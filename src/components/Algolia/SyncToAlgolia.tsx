import { useState } from 'react';
import Button from '@mui/material/Button';
import { syncSearch } from '../../services/algolia';
import { useSnackbar } from '../../contexts/SnackBarProvider';

function Algolia() {
    const [isSyncing, setIsSyncing] = useState(false);
    const { showMessage } = useSnackbar();

    const handleSync = async () => {
        setIsSyncing(true);
        try {
            showMessage(`${await syncSearch()} approved events are in the search.`);
        } catch (error) {
            showMessage(error instanceof Error ? error.message : 'The search could not be updated.');
        } finally {
            setIsSyncing(false);
        }
    };

    return (
        <Button variant="contained" color="primary" onClick={handleSync} disabled={isSyncing} sx={{ marginTop: '20px', marginLeft: '30px' }}>
            {isSyncing ? 'Syncing…' : 'Sync to Algolia'}
        </Button>
    );
}

export default Algolia;
