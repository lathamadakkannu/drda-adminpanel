import { createSlice } from '@reduxjs/toolkit';
import { fetchBlocks, fetchHabitations, fetchHabitationss, fetchPanchayats, } from '../../services/api';

const initialState = {
    blocks: [],
    panchayats: [],
    habits:[],
    habitss:[],

    loading: false,
};

const housingSlice = createSlice({
    name: 'housingData',
    initialState,
    reducers: {
        setBlocks(state, action) { state.blocks = action.payload },
        setPanchayats(state, action) { state.panchayats = action.payload },
        setHabits(state, action) { state.habits = action.payload },
        setHabitss(state, action) { state.habitss = action.payload },
       
        setLoading(state, action) { state.loading = action.payload }
    }
});

export const { setBlocks, setPanchayats, setHabits, setHabitss,setLoading } = housingSlice.actions;

export const loadInitialData = () => async (dispatch) => {
    dispatch(setLoading(true));
    try {
        const [blocks, panchayats, habits,habitss] = await Promise.all([
            fetchBlocks(),
            fetchPanchayats(),
            fetchHabitations(),
            fetchHabitationss()
        ]);
        console.log(blocks.data);
        
        dispatch(setBlocks(blocks.data));
        dispatch(setPanchayats(panchayats.data));
        dispatch(setHabits(habits.data));
        dispatch(setHabitss(habitss.data));

    } catch (error) {
        console.error('Failed to load data', error);
    } finally {
        dispatch(setLoading(false));
    }
};

export default housingSlice.reducer;
