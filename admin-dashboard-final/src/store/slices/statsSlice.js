import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { getDashboardStats } from '../../services/firebase'

export const fetchStats = createAsyncThunk('stats/fetch', async (uid, { rejectWithValue }) => {
  try {
    return await getDashboardStats(uid)
  } catch (err) {
    return rejectWithValue(err.message)
  }
})

// Fallback data — shown when Firebase not configured yet
const FALLBACK = {
  totalRevenue: 84350, totalClients: 0, activeProjects: 12, pendingTasks: 7,
  revenueHistory: [
    { month: 'Jan', revenue: 6200,  expenses: 3100 },
    { month: 'Feb', revenue: 7400,  expenses: 3600 },
    { month: 'Mar', revenue: 6900,  expenses: 3200 },
    { month: 'Apr', revenue: 8100,  expenses: 4000 },
    { month: 'May', revenue: 7600,  expenses: 3700 },
    { month: 'Jun', revenue: 9200,  expenses: 4500 },
    { month: 'Jul', revenue: 8700,  expenses: 4100 },
    { month: 'Aug', revenue: 10450, expenses: 5000 },
  ],
  trafficSources: [
    { name: 'Organic', value: 42 }, { name: 'Referral', value: 28 },
    { name: 'Direct',  value: 18 }, { name: 'Social',   value: 12 },
  ],
  recentActivity: [
    { id: 'a1', type: 'client_added',   message: 'New client Acme Corp added',               time: '2 min ago'  },
    { id: 'a2', type: 'project_update', message: 'Project "Alpha Redesign" moved to review', time: '18 min ago' },
    { id: 'a3', type: 'invoice',        message: 'Invoice #INV-0042 paid — $3,200',          time: '1 hr ago'   },
    { id: 'a4', type: 'client_added',   message: 'New client Globex Inc added',              time: '3 hr ago'   },
    { id: 'a5', type: 'task',           message: '5 tasks marked complete in Sprint 4',      time: 'Yesterday'  },
  ],
}

const statsSlice = createSlice({
  name: 'stats',
  initialState: { data: FALLBACK, loading: false, error: null },
  reducers: {},
  extraReducers: (b) => {
    b
      .addCase(fetchStats.pending,   (s) => { s.loading = true; s.error = null })
      .addCase(fetchStats.fulfilled, (s, { payload }) => { s.data = payload; s.loading = false })
      .addCase(fetchStats.rejected,  (s) => { s.loading = false /* keep FALLBACK data */ })
  },
})

export default statsSlice.reducer
