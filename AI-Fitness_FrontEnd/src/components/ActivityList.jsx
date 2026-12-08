import { Alert, Card, CardContent, Grid, Typography } from '@mui/material'
import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router';
import { getActivities } from '../services/api';

const ActivityList = ({ refreshSignal }) => {
    const [activities, setActivities] = useState([]);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const fetchActivities = async () => {
        try {
            const response = await getActivities();
            setActivities(response.data);
            setError('');
        } catch (error) {
            console.error(error);
            setError('Unable to load activities. Please refresh the page.');
        }
    };

    useEffect(() => {
        fetchActivities();
    }, [refreshSignal]);
    return (
        <>
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            {!error && activities.length === 0 && <Typography>No activities yet.</Typography>}
            <Grid container spacing={2}>
            {activities.map((activity) => (
                <Grid key={activity.id} size={{ xs: 4, sm: 8, md: 12 }}>
                    <Card sx={{ cursor: 'pointer' }}
                        onClick={() => navigate(`/activities/${activity.id}`)}>
                        <CardContent>
                            <Typography variant='h6'>{activity.type}</Typography>
                            <Typography>Duration: {activity.duration}</Typography>
                            <Typography>Calories: {activity.caloriesBurned}</Typography>
                        </CardContent>
                    </Card>
                </Grid>
            ))}
            </Grid>
        </>
    )
}

export default ActivityList
