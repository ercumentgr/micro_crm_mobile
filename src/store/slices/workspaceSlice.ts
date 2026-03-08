import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Workspace {
  id: string;
  name: string;
  ownerId: string;
  planType: string;
}

interface WorkspaceState {
  currentWorkspace: Workspace | null;
  isLoading: boolean;
}

const initialState: WorkspaceState = {
  currentWorkspace: null,
  isLoading: false,
};

const workspaceSlice = createSlice({
  name: 'workspace',
  initialState,
  reducers: {
    setWorkspace: (state, action: PayloadAction<Workspace | null>) => {
      state.currentWorkspace = action.payload;
      state.isLoading = false;
    },
    setWorkspaceLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    clearWorkspace: (state) => {
      state.currentWorkspace = null;
      state.isLoading = false;
    },
  },
});

export const { setWorkspace, setWorkspaceLoading, clearWorkspace } = workspaceSlice.actions;
export default workspaceSlice.reducer;
