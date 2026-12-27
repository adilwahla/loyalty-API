require('dotenv').config();
const { sequelize } = require('../src/models');

const COLUMNS = [
  ['next_visit_order', 'BOOLEAN NOT NULL DEFAULT FALSE'],
  ['next_visit_payment', 'BOOLEAN NOT NULL DEFAULT FALSE'],
  ['next_visit_payment_amount', 'DECIMAL(12,2) NULL'],
  ['next_visit_note', 'TEXT NULL'],
];

(async () => {
  try {
    for (const [name, definition] of COLUMNS) {
      const [existing] = await sequelize.query(
        `SHOW COLUMNS FROM tasks LIKE '${name}'`
      );

      if (!existing.length) {
        await sequelize.query(`ALTER TABLE tasks ADD COLUMN ${name} ${definition}`);
        console.log(`✅ Added column tasks.${name}`);
      } else {
        console.log(`ℹ️ Column tasks.${name} already exists`);
      }
    }
  } catch (e) {
    console.error('❌', e.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
})();
