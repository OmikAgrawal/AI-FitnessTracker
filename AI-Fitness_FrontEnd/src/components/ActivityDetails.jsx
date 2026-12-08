import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { getActivity, getActivityRecommendation } from '../services/api';
import { Box, Card, CardContent, Divider, Typography } from '@mui/material';

const ActivityDetail = () => {
  const { id } = useParams();
  const [activity, setActivity] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [recommendationError, setRecommendationError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    let retryTimer;

    const fetchActivityDetail = async () => {
      try {
        const response = await getActivity(id);
        if (!cancelled) {
          setActivity(response.data);
        }
      } catch (error) {
        console.error('Unable to load activity:', error);
        if (!cancelled) {
          setRecommendationError('Unable to load this activity.');
        }
      }
    }

    const fetchRecommendation = async (attempt = 0) => {
      try {
        const response = await getActivityRecommendation(id);
        if (!cancelled) {
          setRecommendation(response.data);
          setRecommendationError(null);
        }
      } catch (error) {
        // The recommendation is created asynchronously after RabbitMQ processing.
        if (!cancelled && attempt < 10) {
          retryTimer = setTimeout(() => fetchRecommendation(attempt + 1), 2000);
        } else if (!cancelled) {
          setRecommendationError('The AI recommendation is still being generated. Please refresh shortly.');
        }
      }
    };

    fetchActivityDetail();
    fetchRecommendation();

    return () => {
      cancelled = true;
      clearTimeout(retryTimer);
    };
  }, [id]);

  if (!activity) {
    return <Typography>Loading...</Typography>
  }
  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', p: 2 }}>
            <Card sx={{ mb: 2 }}>
                <CardContent>
                    <Typography variant="h5" gutterBottom>Activity Details</Typography>
                    <Typography>Type: {activity.type}</Typography>
                    <Typography>Duration: {activity.duration} minutes</Typography>
                    <Typography>Calories Burned: {activity.caloriesBurned}</Typography>
                    <Typography>Date: {new Date(activity.createdAt).toLocaleString()}</Typography>
                </CardContent>
            </Card>

            {recommendation ? (
                <Card>
                    <CardContent>
                        <Typography variant="h5" gutterBottom>AI Recommendation</Typography>
                        <Typography variant="h6">Analysis</Typography>
                        <Typography paragraph>{recommendation.recommendation}</Typography>
                        
                        <Divider sx={{ my: 2 }} />
                        
                        <Typography variant="h6">Improvements</Typography>
                        {recommendation.improvements?.map((improvement, index) => (
                            <Typography key={index} paragraph>• {improvement}</Typography>
                        ))}
                        
                        <Divider sx={{ my: 2 }} />
                        
                        <Typography variant="h6">Suggestions</Typography>
                        {recommendation.suggestions?.map((suggestion, index) => (
                            <Typography key={index} paragraph>• {suggestion}</Typography>
                        ))}
                        
                        <Divider sx={{ my: 2 }} />
                        
                        <Typography variant="h6">Safety Guidelines</Typography>
                        {recommendation.safety?.map((safety, index) => (
                            <Typography key={index} paragraph>• {safety}</Typography>
                        ))}
                    </CardContent>
                </Card>
            ) : (
                <Typography>{recommendationError || 'Generating AI recommendation...'}</Typography>
            )}
        </Box>
  )
}

export default ActivityDetail
