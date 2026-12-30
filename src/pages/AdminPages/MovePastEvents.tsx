import { useState } from 'react';
import { Button } from '@mui/material';
import { Timestamp } from 'firebase/firestore';
import { AppEvent } from '../../types/Event.types';
import { movePastEvents, planMove } from '../../services/movePastEvents';
import { useSnackbar } from '../../contexts/SnackBarProvider';
import useSyncSearch from '../../hooks/useSyncSearch';

const day = (date: Date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

const MovePastEvents = ({ events }: { events: AppEvent[] }) => {
    const [isMoving, setIsMoving] = useState(false);
    const { showMessage } = useSnackbar();
    const updateSearch = useSyncSearch();
    const plan = planMove(events.flatMap(({ eventDateTime }) => (eventDateTime instanceof Timestamp ? eventDateTime.toDate() : [])));

    if (!plan && !isMoving) return null;

    const handleMove = async () => {
        if (!plan) return;
        const question = `Move ${plan.count} past events ${plan.weeks} weeks forward? They will run from ${day(plan.first)} to ${day(plan.last)}, on the same weekdays and times.`;
        if (!window.confirm(question)) return;

        setIsMoving(true);
        try {
            showMessage(`${await movePastEvents(plan.weeks)} events moved.`);
            await updateSearch();
        } catch (error) {
            console.error('Error moving events:', error);
            showMessage('Not all events could be moved. Try again to move the rest.');
        } finally {
            setIsMoving(false);
        }
    };

    return (
        <Button variant="outlined" onClick={handleMove} disabled={isMoving} sx={{ mt: 2 }}>
            {isMoving ? 'Moving events…' : 'Move past events forward'}
        </Button>
    );
};

export default MovePastEvents;
