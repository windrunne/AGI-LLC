const Wallet = require("../models/walletModel");
const { ethers } = require("ethers");
require("dotenv").config();

const getProvider = () => {
  const rpcUrl = process.env.ETHEREUM_RPC_URL || "https://mainnet.infura.io/v3/PROJECT_ID";
  return new ethers.JsonRpcProvider(rpcUrl);
};

/**
 * @desc Create new wallet for user
 * @route POST /api/wallet/create
 * @access private
 */
module.exports.createWallet = async (req, res, next) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ 
        status: false, 
        msg: "User ID is required" 
      });
    }

    const existingWallet = await Wallet.findOne({ userId });
    if (existingWallet) {
      return res.status(400).json({ 
        status: false, 
        msg: "User already has a wallet" 
      });
    }

    const wallet = ethers.Wallet.createRandom();
    
    const newWallet = await Wallet.create({
      userId,
      address: wallet.address,
      privateKey: wallet.privateKey,
      balance: '0',
      nonce: 0
    });

    const walletResponse = {
      address: newWallet.address,
      balance: newWallet.balance,
      nonce: newWallet.nonce,
      createdAt: newWallet.createdAt
    };

    return res.status(201).json({
      status: true,
      wallet: walletResponse,
      msg: "Wallet created successfully"
    });

  } catch (ex) {
    next(ex);
  }
};

/**
 * @desc Get wallet information
 * @route GET /api/wallet/:userId
 * @access private
 */
module.exports.getWallet = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const wallet = await Wallet.findOne({ userId }).select('-privateKey');
    
    if (!wallet) {
      return res.status(404).json({ 
        status: false, 
        msg: "Wallet not found" 
      });
    }

    try {
      const provider = getProvider();
      const balance = await provider.getBalance(wallet.address);
      wallet.balance = ethers.formatEther(balance);
      
      const nonce = await provider.getTransactionCount(wallet.address);
      wallet.nonce = nonce;
      
      await wallet.save();
    } catch (error) {
      console.log("Error updating balance:", error.message);
    }

    return res.json({
      status: true,
      wallet
    });

  } catch (ex) {
    next(ex);
  }
};

/**
 * @desc Send ETH transaction
 * @route POST /api/wallet/send
 * @access private
 */
module.exports.sendTransaction = async (req, res, next) => {
  try {
    const { userId, toAddress, amount, gasPrice } = req.body;

    if (!userId || !toAddress || !amount) {
      return res.status(400).json({ 
        status: false, 
        msg: "User ID, recipient address, and amount are required" 
      });
    }

    if (!ethers.isAddress(toAddress)) {
      return res.status(400).json({ 
        status: false, 
        msg: "Invalid recipient address" 
      });
    }

    const wallet = await Wallet.findOne({ userId }).select('+privateKey');
    if (!wallet) {
      return res.status(404).json({ 
        status: false, 
        msg: "Wallet not found" 
      });
    }

    const provider = getProvider();
    const walletInstance = new ethers.Wallet(wallet.privateKey, provider);

    const amountWei = ethers.parseEther(amount.toString());

    const balance = await provider.getBalance(wallet.address);
    if (balance < amountWei) {
      return res.status(400).json({ 
        status: false, 
        msg: "Insufficient balance" 
      });
    }

    const tx = {
      to: toAddress,
      value: amountWei,
      gasPrice: gasPrice ? ethers.parseUnits(gasPrice, 'gwei') : undefined
    };

    const transaction = await walletInstance.sendTransaction(tx);
    
    const newTransaction = {
      hash: transaction.hash,
      from: wallet.address,
      to: toAddress,
      value: amount,
      gasPrice: gasPrice || '0',
      gasUsed: '0',
      status: 'pending',
      type: 'send'
    };

    wallet.transactions.push(newTransaction);
    await wallet.save();

    return res.json({
      status: true,
      transaction: {
        hash: transaction.hash,
        from: wallet.address,
        to: toAddress,
        value: amount,
        status: 'pending'
      },
      msg: "Transaction sent successfully"
    });

  } catch (ex) {
    next(ex);
  }
};

/**
 * @desc Get transaction history
 * @route GET /api/wallet/transactions/:userId
 * @access private
 */
module.exports.getTransactions = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const wallet = await Wallet.findOne({ userId });
    if (!wallet) {
      return res.status(404).json({ 
        status: false, 
        msg: "Wallet not found" 
      });
    }

    const skip = (page - 1) * limit;
    const transactions = wallet.transactions
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(skip, skip + parseInt(limit));

    return res.json({
      status: true,
      transactions,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(wallet.transactions.length / limit),
        totalTransactions: wallet.transactions.length
      }
    });

  } catch (ex) {
    next(ex);
  }
};

/**
 * @desc Get transaction status
 * @route GET /api/wallet/transaction/:hash
 * @access private
 */
module.exports.getTransactionStatus = async (req, res, next) => {
  try {
    const { hash } = req.params;

    const provider = getProvider();
    const transaction = await provider.getTransaction(hash);
    const receipt = await provider.getTransactionReceipt(hash);

    if (!transaction) {
      return res.status(404).json({ 
        status: false, 
        msg: "Transaction not found" 
      });
    }

    const status = receipt ? (receipt.status === 1 ? 'confirmed' : 'failed') : 'pending';

    return res.json({
      status: true,
      transaction: {
        hash,
        from: transaction.from,
        to: transaction.to,
        value: ethers.formatEther(transaction.value),
        gasPrice: ethers.formatUnits(transaction.gasPrice, 'gwei'),
        gasUsed: receipt ? receipt.gasUsed.toString() : '0',
        status,
        blockNumber: receipt ? receipt.blockNumber : null,
        timestamp: Date.now()
      }
    });

  } catch (ex) {
    next(ex);
  }
};

/**
 * @desc Get gas price estimate
 * @route GET /api/wallet/gas-price
 * @access public
 */
module.exports.getGasPrice = async (req, res, next) => {
  try {
    const provider = getProvider();
    const gasPrice = await provider.getFeeData();

    return res.json({
      status: true,
      gasPrice: {
        slow: ethers.formatUnits(gasPrice.gasPrice * 8n / 10n, 'gwei'),
        standard: ethers.formatUnits(gasPrice.gasPrice, 'gwei'),
        fast: ethers.formatUnits(gasPrice.gasPrice * 12n / 10n, 'gwei')
      }
    });

  } catch (ex) {
    next(ex);
  }
};
