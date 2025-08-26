import { ethers } from 'ethers';

class Web3Service {
  constructor() {
    this.provider = null;
    this.signer = null;
    this.isConnected = false;
  }

  async initializeProvider(rpcUrl = null) {
    try {
      if (rpcUrl) {
        this.provider = new ethers.JsonRpcProvider(rpcUrl);
      } else if (window.ethereum) {
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        this.provider = new ethers.BrowserProvider(window.ethereum);
        this.signer = await this.provider.getSigner();
        this.isConnected = true;
      } else {
        this.provider = new ethers.JsonRpcProvider(
          process.env.REACT_APP_ETHEREUM_RPC_URL || 
          "https://mainnet.infura.io/v3/PROJECT_ID"
        );
      }
      return true;
    } catch (error) {
      console.error('Failed to initialize Web3 provider:', error);
      return false;
    }
  }

  async getCurrentAccount() {
    try {
      if (this.signer) {
        return await this.signer.getAddress();
      }
      return null;
    } catch (error) {
      console.error('Failed to get current account:', error);
      return null;
    }
  }

  async getBalance(address) {
    try {
      if (!this.provider) {
        throw new Error('Provider not initialized');
      }
      const balance = await this.provider.getBalance(address);
      return ethers.formatEther(balance);
    } catch (error) {
      console.error('Failed to get balance:', error);
      throw error;
    }
  }

  async getGasPrice() {
    try {
      if (!this.provider) {
        throw new Error('Provider not initialized');
      }
      const feeData = await this.provider.getFeeData();
      return {
        slow: ethers.formatUnits(feeData.gasPrice * 8n / 10n, 'gwei'),
        standard: ethers.formatUnits(feeData.gasPrice, 'gwei'),
        fast: ethers.formatUnits(feeData.gasPrice * 12n / 10n, 'gwei')
      };
    } catch (error) {
      console.error('Failed to get gas price:', error);
      throw error;
    }
  }

  async sendTransaction(toAddress, amount, gasPrice = null) {
    try {
      if (!this.signer) {
        throw new Error('No signer available. Please connect wallet.');
      }

      const amountWei = ethers.parseEther(amount.toString());
      
      const tx = {
        to: toAddress,
        value: amountWei,
        gasPrice: gasPrice ? ethers.parseUnits(gasPrice, 'gwei') : undefined
      };

      const transaction = await this.signer.sendTransaction(tx);
      return transaction;
    } catch (error) {
      console.error('Failed to send transaction:', error);
      throw error;
    }
  }

  async getTransactionStatus(hash) {
    try {
      if (!this.provider) {
        throw new Error('Provider not initialized');
      }

      const transaction = await this.provider.getTransaction(hash);
      const receipt = await this.provider.getTransactionReceipt(hash);

      if (!transaction) {
        throw new Error('Transaction not found');
      }

      const status = receipt ? (receipt.status === 1 ? 'confirmed' : 'failed') : 'pending';

      return {
        hash,
        from: transaction.from,
        to: transaction.to,
        value: ethers.formatEther(transaction.value),
        gasPrice: ethers.formatUnits(transaction.gasPrice, 'gwei'),
        gasUsed: receipt ? receipt.gasUsed.toString() : '0',
        status,
        blockNumber: receipt ? receipt.blockNumber : null,
        timestamp: Date.now()
      };
    } catch (error) {
      console.error('Failed to get transaction status:', error);
      throw error;
    }
  }

  validateAddress(address) {
    return ethers.isAddress(address);
  }

  formatAddress(address, startChars = 6, endChars = 4) {
    if (!address) return '';
    return `${address.slice(0, startChars)}...${address.slice(-endChars)}`;
  }

  convertEthToUsd(ethAmount, ethPrice = 2000) {
    return (parseFloat(ethAmount) * ethPrice).toFixed(2);
  }

  async getNetworkInfo() {
    try {
      if (!this.provider) {
        throw new Error('Provider not initialized');
      }
      
      const network = await this.provider.getNetwork();
      const blockNumber = await this.provider.getBlockNumber();
      
      return {
        chainId: network.chainId,
        name: network.name,
        blockNumber: blockNumber.toString()
      };
    } catch (error) {
      console.error('Failed to get network info:', error);
      throw error;
    }
  }

  isMetaMaskInstalled() {
    return typeof window.ethereum !== 'undefined';
  }

  async requestAccounts() {
    try {
      if (!this.isMetaMaskInstalled()) {
        throw new Error('MetaMask is not installed');
      }
      
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      });
      
      if (accounts.length > 0) {
        this.signer = await this.provider.getSigner();
        this.isConnected = true;
        return accounts[0];
      }
      
      return null;
    } catch (error) {
      console.error('Failed to request accounts:', error);
      throw error;
    }
  }

  onAccountsChanged(callback) {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', callback);
    }
  }

  onChainChanged(callback) {
    if (window.ethereum) {
      window.ethereum.on('chainChanged', callback);
    }
  }

  disconnect() {
    this.signer = null;
    this.isConnected = false;
  }
}

const web3Service = new Web3Service();

export default web3Service;
