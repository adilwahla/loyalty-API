const { Op } = require('sequelize');
const { User } = require('../../models');
const AppError = require('../../utils/appError');

function clean(value) {
  return value == null ? '' : String(value).trim();
}

/**
 * Current-link filter for the caller.
 * A sales rep is matched by their own salesRepId only: their branchManagerId is
 * their manager's code, so falling back to it would expose the manager's customers.
 */
function linkedCustomersWhere(user) {
  if (user.role === 'BRANCH_MANAGER') {
    const code = clean(user.salesRepId) || clean(user.branchManagerId);
    return code ? { [Op.or]: [{ salesRepId: code }, { branchManagerId: code }] } : null;
  }

  const code = clean(user.salesRepId);
  return code ? { salesRepId: code } : null;
}

/** All customers currently linked to the user, regardless of tasks or status. */
async function listMyCustomers(userId) {
  const user = await User.findByPk(userId, {
    attributes: ['id', 'role', 'salesRepId', 'branchManagerId'],
  });
  if (!user) {
    throw new AppError('Unauthorized: user not found', 401);
  }

  const linkWhere = linkedCustomersWhere(user);
  if (!linkWhere) {
    throw new AppError('Sales rep profile is missing an assignee code', 403);
  }

  const customers = await User.findAll({
    where: {
      role: 'BUSINESS_OWNER',
      bsgCustId: { [Op.and]: [{ [Op.not]: null }, { [Op.ne]: '' }] },
      ...linkWhere,
    },
    attributes: ['bsgCustId', 'businessName', 'fullName'],
    raw: true,
  });

  return customers
    .map((c) => ({
      customerId: c.bsgCustId,
      name: clean(c.businessName) || clean(c.fullName) || c.bsgCustId,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'ar'));
}

module.exports = {
  listMyCustomers,
};
