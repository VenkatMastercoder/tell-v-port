import React, { useState, useEffect } from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { COLORS, FONTS } from '../constants/theme';

interface TimeState {
  h: number;
  m: number;
  s: number;
}

const StopWatch: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState<TimeState>({ h: 0, m: 0, s: 0 });
  const [targetTime] = useState(() => {
    // Set target time to next 8:00 PM
    const now = new Date();
    const target = new Date(now);
    target.setHours(20, 0, 0, 0); // Set to 8:00 PM
    
    // If it's already past 8:00 PM, set target to next day
    if (now > target) {
      target.setDate(target.getDate() + 1);
    }
    
    return target;
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const difference = targetTime.getTime() - now.getTime();
      
      if (difference <= 0) {
        // Reset target time to next day's 8:00 PM
        targetTime.setDate(targetTime.getDate() + 1);
        return calculateTimeLeft();
      }

      const hours = Math.floor(difference / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      return {
        h: hours,
        m: minutes,
        s: seconds
      };
    };

    // Update time immediately
    setTimeLeft(calculateTimeLeft());

    // Update every second
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    // Cleanup interval on component unmount
    return () => clearInterval(timer);
  }, [targetTime]);

  const TimeUnit: React.FC<{ value: number; unit: string }> = ({ value, unit }) => (
    <View style={styles.timeUnit}>
      <Text style={styles.timeValue}>
        {value.toString().padStart(2, '0')}
      </Text>
      <Text style={styles.timeLabel}>{unit}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <TimeUnit value={timeLeft.h} unit="h" />
      <TimeUnit value={timeLeft.m} unit="m" />
      <TimeUnit value={timeLeft.s} unit="s" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  timeUnit: {
    flexDirection: 'row',
    gap: 2,
    backgroundColor: COLORS.secondary,
    borderRadius: 4,
    paddingVertical: 2,
    paddingHorizontal: 5,
  },
  timeValue: {
    ...FONTS.fontMedium,
    fontSize: 13,
    color: COLORS.title,
  },
  timeLabel: {
    ...FONTS.fontMedium,
    fontSize: 13,
    color: COLORS.title,
  },
});

export default StopWatch;