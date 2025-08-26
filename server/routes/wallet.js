const {
  createWallet,
  getWallet,
  sendTransaction,
  getTransactions,
  getTransactionStatus,
  getGasPrice,
} = require("../controllers/walletController");

const router = require("express").Router();

router.post("/create", createWallet);
router.get("/:userId", getWallet);
router.get("/transactions/:userId", getTransactions);
router.get("/transaction/:hash", getTransactionStatus);
router.get("/gas-price", getGasPrice);

router.post("/send", sendTransaction);

module.exports = router;
