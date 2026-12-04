const campaignDataService = require("../services/campaignDataService");

const saveCampaignDataController = async (req, res) => {
  try {
    const { cd_title, cd_size, cd_location, cd_date_of_display, cd_remark } =
      req.body;

    await campaignDataService.saveCampaignDataService({
      cd_title,
      cd_size,
      cd_location,
      cd_date_of_display,
      cd_remark,
    });

    res.status(201).json({
      success: true,
      message: "Campaign Data Saved Successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getAllCampaignDataController = async (req, res) => {
  try {
    const employees = await campaignDataService.getAllCampaignDataService();

    res.status(201).json({
      success: true,
      message: "Campaign details successfully.",
      data: employees,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateCampaignDataController = async (req, res) => {
  try {
    const { cd_id } = req.params;

    const result = await campaignDataService.updateCampaignDataService(
      cd_id,
      req.body,
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Campaign record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Campaign record updated successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteCampaignDataController = async (req, res) => {
  try {
    const { cd_id } = req.params;

    const result = await campaignDataService.deleteCampaignDataService(
      cd_id,
      req.body,
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Campaign deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  saveCampaignDataController,
  getAllCampaignDataController,
  updateCampaignDataController,
  deleteCampaignDataController,
};
