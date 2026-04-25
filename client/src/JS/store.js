import { configureStore } from '@reduxjs/toolkit'
import userReducer from './userSlice/userSlice'
import companyReducer from './userSlice/Companyslice'
import adminReducer from './userSlice/Adminslice'
import offerReducer from './userSlice/offerSlice'
import applicationReducer from './userSlice/applicationSlice'
import qcmReducer from './userSlice/qcmSlice'
import submissionReducer from './userSlice/submissionSlice'

export const store = configureStore({
  reducer: {
    user: userReducer,
    company: companyReducer,
    admin: adminReducer,
    offer: offerReducer,
    application: applicationReducer,
    qcm: qcmReducer,
    submission: submissionReducer,
  },
})