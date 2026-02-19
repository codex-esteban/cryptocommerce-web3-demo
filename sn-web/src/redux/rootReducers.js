import userReducer from './users/users';
import web3Reducer from './web3/web3Slice';

const rootReducers = {
  user: userReducer,
  web3: web3Reducer,
};

export default rootReducers;
