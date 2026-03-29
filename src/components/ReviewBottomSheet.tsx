import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  Animated,
  Dimensions,
  Keyboard,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import {postMovieRating} from '../api/movies';
import useTheme from '../hooks/useTheme';
import type {Theme} from '../theme';

const {height: SCREEN_HEIGHT} = Dimensions.get('window');
const SHEET_HEIGHT = SCREEN_HEIGHT * 0.42;
const STARS = [1, 2, 3, 4, 5];

interface Props {
  visible: boolean;
  onClose: () => void;
  movieId: number;
}

type SubmitState = 'idle' | 'loading' | 'success' | 'error';

const ReviewBottomSheet: React.FC<Props> = ({visible, onClose, movieId}) => {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [internalVisible, setInternalVisible] = useState(false);
  const [rating, setRating] = useState(0);
  const [submitState, setSubmitState] = useState<SubmitState>('idle');

  const slideAnim = useRef(new Animated.Value(SHEET_HEIGHT)).current;
  const overlayAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setRating(0);
      setSubmitState('idle');
      setInternalVisible(true);
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          bounciness: 0,
          speed: 14,
          useNativeDriver: true,
        }),
        Animated.timing(overlayAnim, {
          toValue: 1,
          duration: 240,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Keyboard.dismiss();
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: SHEET_HEIGHT,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(overlayAnim, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start(() => setInternalVisible(false));
    }
  }, [visible, slideAnim, overlayAnim]);

  const handleSubmit = useCallback(async () => {
    if (!rating || submitState === 'loading') {
      return;
    }
    setSubmitState('loading');
    try {
      // TMDB rating value: 1★=2, 2★=4, … 5★=10
      await postMovieRating(movieId, rating * 2);
      setSubmitState('success');
      setTimeout(() => onClose(), 1200);
    } catch {
      setSubmitState('error');
    }
  }, [rating, movieId, submitState, onClose]);

  return (
    <Modal
      visible={internalVisible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}>
      {/* Dim overlay */}
      <TouchableWithoutFeedback onPress={onClose}>
        <Animated.View style={[styles.overlay, {opacity: overlayAnim}]} />
      </TouchableWithoutFeedback>

      {/* Sheet */}
      <Animated.View
        style={[styles.sheet, {transform: [{translateY: slideAnim}]}]}>
        {/* Drag handle */}
        <View style={styles.handle} />

        {/* Header */}
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Rate this Movie</Text>
          <TouchableOpacity
            onPress={onClose}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Text style={styles.closeIcon}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Stars */}
        <View style={styles.starsRow}>
          {STARS.map(star => (
            <TouchableOpacity
              key={star}
              onPress={() => setRating(star)}
              disabled={submitState === 'loading' || submitState === 'success'}
              hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
              <Text style={[styles.star, star <= rating && styles.starFilled]}>
                ★
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Rating label */}
        <Text style={styles.ratingLabel}>
          {rating === 0
            ? 'Tap a star to rate'
            : `${rating * 2} / 10`}
        </Text>

        {/* Feedback */}
        {submitState === 'success' && (
          <Text style={styles.feedbackSuccess}>✓ Rating submitted!</Text>
        )}
        {submitState === 'error' && (
          <Text style={styles.feedbackError}>
            Failed to submit. Please try again.
          </Text>
        )}

        {/* Submit */}
        <TouchableOpacity
          style={[
            styles.submitBtn,
            (!rating || submitState === 'loading' || submitState === 'success') &&
              styles.submitBtnDisabled,
          ]}
          onPress={handleSubmit}
          disabled={!rating || submitState === 'loading' || submitState === 'success'}
          activeOpacity={0.8}>
          <Text style={styles.submitText}>
            {submitState === 'loading' ? 'Submitting…' : 'Submit Rating'}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </Modal>
  );
};

const createStyles = (theme: Theme) => StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: SHEET_HEIGHT,
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: theme.borderRadius.xl,
    borderTopRightRadius: theme.borderRadius.xl,
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.xxxl,
    ...theme.shadows.card,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.colors.border,
    alignSelf: 'center',
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  sheetTitle: {
    ...theme.typography.subheading,
  },
  closeIcon: {
    fontSize: 16,
    color: theme.colors.text.secondary,
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  star: {
    fontSize: 44,
    color: theme.colors.border,
  },
  starFilled: {
    color: theme.colors.rating,
  },
  ratingLabel: {
    ...theme.typography.body,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
  },
  feedbackSuccess: {
    ...theme.typography.body,
    color: theme.colors.success,
    textAlign: 'center',
    marginBottom: theme.spacing.md,
  },
  feedbackError: {
    ...theme.typography.body,
    color: theme.colors.error,
    textAlign: 'center',
    marginBottom: theme.spacing.md,
  },
  submitBtn: {
    backgroundColor: theme.colors.secondary,
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
    marginTop: theme.spacing.sm,
  },
  submitBtnDisabled: {
    opacity: 0.45,
  },
  submitText: {
    ...theme.typography.body,
    fontWeight: '600',
    color: theme.colors.text.inverse,
  },
});

export default ReviewBottomSheet;
