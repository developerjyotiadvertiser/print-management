const express = require("express");
const router = express.Router();
const campaignDataController = require("../controller/campaignDataController");

router.post(
  "/save-campaign",
  campaignDataController.saveCampaignDataController,
);
router.get(
  "/get-all-campaign",
  campaignDataController.getAllCampaignDataController,
);
router.put(
  "/update-campaign/:cd_id",
  campaignDataController.updateCampaignDataController,
);
router.delete(
  "/delete-campaign/:cd_id",
  campaignDataController.deleteCampaignDataController,
);

module.exports = router;
