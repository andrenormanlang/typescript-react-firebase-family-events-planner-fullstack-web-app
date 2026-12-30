import { useCallback } from 'react';
import { useSnackbar } from '../contexts/SnackBarProvider';
import { syncSearch } from '../services/algolia';

// The event itself is already saved at this point, so a failed search update is only reported.
const useSyncSearch = () => {
    const { showMessage } = useSnackbar();

    return useCallback(async () => {
        try {
            await syncSearch();
        } catch (error) {
            showMessage(`Event saved. ${error instanceof Error ? error.message : 'The search could not be updated.'}`);
        }
    }, [showMessage]);
};

export default useSyncSearch;
