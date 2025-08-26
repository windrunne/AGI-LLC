# DefiGuard - ETH Wallet Application

A full-stack Ethereum wallet application built with React, Node.js, and Web3 technologies. This application demonstrates senior-level skills in Frontend, Backend, and Web3 development with a focus on security, scalability, and clean architecture.

## 🚀 Features

### Core Wallet Functionality
- **Wallet Creation**: Generate new Ethereum wallets with secure key management
- **Balance Management**: Real-time ETH balance tracking and updates
- **Transaction Sending**: Send ETH to any Ethereum address with gas price optimization
- **Transaction History**: Complete transaction tracking with status monitoring
- **Gas Price Estimation**: Dynamic gas price recommendations (Slow, Standard, Fast)

### Security Features
- **Private Key Protection**: Private keys are never exposed in API responses
- **Input Validation**: Comprehensive address and amount validation
- **Secure Storage**: MongoDB-based wallet storage with encryption-ready schemas
- **JWT Authentication**: Secure user authentication and session management

### User Experience
- **Responsive Design**: Mobile-first design with Bootstrap 5.3.3
- **Real-time Updates**: Live balance and transaction status updates
- **Intuitive Interface**: Clean, modern UI with clear action buttons
- **Error Handling**: Comprehensive error messages and user feedback

## 🛠️ Technology Stack

### Frontend
- **React 19.0.0**: Latest React with modern hooks and features
- **React Router v6**: Client-side routing and navigation
- **Bootstrap 5.3.3**: Responsive CSS framework
- **React Bootstrap**: Bootstrap components for React
- **FontAwesome**: Icon library for enhanced UI
- **Custom CSS**: Tailored styling with animations and gradients

### Backend
- **Node.js**: Server-side JavaScript runtime
- **Express.js**: Web application framework
- **MongoDB**: NoSQL database for wallet and transaction storage
- **Mongoose ODM**: MongoDB object modeling and validation
- **JWT**: JSON Web Token authentication
- **bcrypt**: Password hashing and security
- **Socket.io**: Real-time communication
- **CORS**: Cross-origin resource sharing

### Web3 & Blockchain
- **Ethers.js v6**: Modern Ethereum library for wallet operations
- **Web3.js**: Alternative Web3 implementation
- **Ethereum RPC**: Infura/Alchemy integration for blockchain access
- **Wallet Generation**: Secure random wallet creation
- **Transaction Management**: Complete transaction lifecycle handling

### Development Tools
- **npm**: Package management
- **Concurrently**: Run multiple commands simultaneously
- **dotenv**: Environment variable management
- **ESLint**: Code quality and consistency

## 🏗️ Architecture

### Project Structure
```
defiguard/
├── server/                 # Backend server
│   ├── controllers/       # Business logic controllers
│   ├── models/           # Database schemas and models
│   ├── routes/           # API endpoint definitions
│   └── index.js          # Server entry point
├── src/                   # Frontend React application
│   ├── components/       # Reusable UI components
│   ├── pages/            # Page-level components
│   ├── services/         # API and Web3 service layers
│   ├── utils/            # Utility functions and helpers
│   └── App.js            # Main application component
├── public/                # Static assets
└── package.json           # Dependencies and scripts
```

### Design Patterns
- **MVC Architecture**: Model-View-Controller pattern in backend
- **Component-Based Architecture**: Modular React components
- **Service Layer Pattern**: Centralized API and Web3 services
- **Singleton Pattern**: Web3Service and ApiService instances
- **Middleware Pattern**: Express.js middleware for authentication and validation

### Database Schema
- **Wallet Model**: User wallet information, addresses, and balances
- **Transaction Model**: Complete transaction history and metadata
- **User Model**: Authentication and user management
- **Message Model**: Chat and communication features

## 📡 API Endpoints

### Wallet Operations
- `POST /api/wallet/create` - Create new wallet for user
- `GET /api/wallet/:userId` - Get wallet information and balance
- `POST /api/wallet/send` - Send ETH transaction
- `GET /api/wallet/transactions/:userId` - Get transaction history
- `GET /api/wallet/transaction/:hash` - Get transaction status
- `GET /api/wallet/gas-price` - Get current gas price estimates

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User authentication
- `GET /api/auth/profile` - Get user profile

### Messaging
- `POST /api/messages/send` - Send message
- `GET /api/messages/:userId` - Get user messages

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- MongoDB (local or Atlas)
- Ethereum RPC endpoint (Infura, Alchemy, etc.)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd defiguard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment setup**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

4. **Database setup**
   ```bash
   # Start MongoDB locally or update MONGO_URL in .env
   ```

5. **Start the application**
   ```bash
   # Terminal 1: Start backend server
   npm run server
   
   # Terminal 2: Start frontend
   npm start
   ```

### Environment Variables
See `env.example` for complete configuration options. Key variables:
- `MONGO_URL`: MongoDB connection string
- `ETHEREUM_RPC_URL`: Ethereum network RPC endpoint
- `JWT_SECRET`: JWT authentication secret
- `PORT`: Server port (default: 3003)

## 🔧 Configuration

### Ethereum Networks
- **Mainnet**: Production Ethereum network
- **Testnets**: Sepolia, Goerli for development
- **Alternative Networks**: Polygon, BSC, etc.

### Gas Price Strategies
- **Slow**: Lower fees, longer confirmation times
- **Standard**: Balanced fees and confirmation times
- **Fast**: Higher fees, faster confirmation times

### Security Settings
- **CORS**: Configure allowed origins
- **Rate Limiting**: API request throttling
- **JWT Expiration**: Token lifetime management

## 🧪 Testing

### Manual Testing
1. **Wallet Creation**: Navigate to `/wallet` and create a new wallet
2. **Balance Check**: Verify balance displays correctly
3. **Transaction Sending**: Test sending ETH (use testnet for safety)
4. **History Viewing**: Check transaction history display

### API Testing
- Use Postman or similar tools to test API endpoints
- Verify proper error handling and validation
- Test authentication and authorization

## 🚀 Deployment

### Production Considerations
- **Environment Variables**: Secure production credentials
- **Database**: Use managed MongoDB service (Atlas)
- **RPC Endpoints**: Production-grade Ethereum providers
- **SSL/TLS**: Enable HTTPS for production
- **Monitoring**: Implement logging and monitoring
- **Backup**: Regular database backups

### Deployment Options
- **Heroku**: Easy deployment with add-ons
- **AWS**: Scalable cloud infrastructure
- **Vercel**: Frontend deployment
- **Docker**: Containerized deployment

## 🔒 Security Features

### Private Key Management
- Private keys are never exposed in API responses
- Secure storage with encryption-ready schemas
- Access control through user authentication

### Input Validation
- Ethereum address format validation
- Amount validation and balance checks
- SQL injection prevention through Mongoose

### Authentication & Authorization
- JWT-based session management
- Secure password hashing with bcrypt
- Role-based access control ready

## 📈 Performance Optimizations

### Frontend
- React.memo for component optimization
- Lazy loading for route-based code splitting
- Efficient state management with hooks

### Backend
- Database indexing for fast queries
- Connection pooling for MongoDB
- Efficient error handling and logging

### Web3
- Provider connection pooling
- Gas price caching
- Transaction status polling optimization

## 🔮 Future Enhancements

### Planned Features
- **Multi-chain Support**: Polygon, BSC, Solana
- **Token Management**: ERC-20 and ERC-721 support
- **DeFi Integration**: Yield farming, staking
- **Mobile App**: React Native implementation
- **Hardware Wallet**: Ledger, Trezor integration

### Scalability Improvements
- **Microservices**: Service decomposition
- **Caching**: Redis for performance
- **Load Balancing**: Multiple server instances
- **Database Sharding**: Horizontal scaling

## 🤝 Contributing

### Development Guidelines
- Follow existing code patterns and architecture
- Maintain consistent coding style
- Write comprehensive tests
- Update documentation

### Code Quality
- ESLint configuration for consistency
- Prettier for code formatting
- TypeScript migration path
- Comprehensive error handling
