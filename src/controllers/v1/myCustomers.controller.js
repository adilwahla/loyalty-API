const { error } = require('../../utils/response');
const myCustomersService = require('../../services/v1/myCustomers.service');

exports.getMyCustomers = async (req, res) => {
  try {
    const data = await myCustomersService.listMyCustomers(req.user.id);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    const status = err.statusCode || 500;
    if (status === 500) {
      console.error('[my-customers] failed', err.message);
    }
    const message = err.isOperational ? err.message : 'Failed to fetch customers';
    return res.status(status).json(error(message));
  }
};
