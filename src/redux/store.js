import { configureStore } from '@reduxjs/toolkit'
import userReducer from "./userSlice"
import agentReducer from "./agentSlic"

export const store = configureStore({
  reducer: {
    user:userReducer,
    agent: agentReducer
  }
})