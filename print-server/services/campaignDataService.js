const pool = require("../config/db");
const moment = require("moment-timezone");

const saveCampaignDataService = async (data) => {
  const { cd_title, cd_size, cd_location, cd_date_of_display, cd_remark } =
    data;
  const createdAt = moment().tz("Asia/Kolkata").format("DD-MM-YYYY HH:mm:ss");
  const sql = `
        INSERT INTO campaign_data
        (cd_title, cd_size, cd_location, cd_date_of_display, cd_remark, cd_created_at)
        VALUES (?, ?, ?, ?, ?, ?)
    `;
  const [result] = await pool.query(sql, [
    cd_title,
    cd_size,
    cd_location,
    cd_date_of_display,
    cd_remark,
    createdAt,
  ]);
  return result;
};

const getAllCampaignDataService = async () => {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM campaign_data ORDER BY cd_id DESC`,
    );

    return {
      success: true,
      data: rows,
    };
  } catch (error) {
    throw error;
  }
};

const updateCampaignDataService = async (cd_id, data) => {
  const fields = [];
  const values = [];

  const updateAt = moment().tz("Asia/Kolkata").format("DD-MM-YYYY HH:mm:ss");

  if (data.cd_title !== undefined) {
    fields.push("cd_title = ?");
    values.push(data.cd_title);
  }

  if (data.cd_size !== undefined) {
    fields.push("cd_size = ?");
    values.push(data.cd_size);
  }

  if (data.cd_location !== undefined) {
    fields.push("cd_location = ?");
    values.push(data.cd_location);
  }

  if (data.cd_date_of_display !== undefined) {
    fields.push("cd_date_of_display = ?");
    values.push(data.cd_date_of_display);
  }

  if (data.cd_remark !== undefined) {
    fields.push("cd_remark = ?");
    values.push(data.cd_remark);
  }

  // Nothing to update
  if (fields.length === 0) {
    throw new Error("No fields provided for update.");
  }

  // Always update print_updated_at
  fields.push("cd_updated_at = ?");
  values.push(updateAt);

  values.push(cd_id);

  const sql = `
    UPDATE campaign_data
    SET ${fields.join(", ")}
    WHERE cd_id = ?
  `;

  const [result] = await pool.query(sql, values);

  return result;
};

const deleteCampaignDataService = async (cd_id) => {
  try {
    const sql = `
      DELETE FROM campaign_data
      WHERE cd_id = ?
    `;

    const [result] = await pool.query(sql, [cd_id]);

    return result;
  } catch (error) {
    throw error;
  }
};

module.exports = {
  saveCampaignDataService,
  getAllCampaignDataService,
  updateCampaignDataService,
  deleteCampaignDataService,
};
