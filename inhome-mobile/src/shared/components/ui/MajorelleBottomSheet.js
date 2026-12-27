import React, { forwardRef, useCallback, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetView,
} from '@gorhom/bottom-sheet';

const DEFAULT_SNAP_POINTS = ['40%', '65%', '90%'];

export const MajorelleBottomSheet = forwardRef(function MajorelleBottomSheet(
  {
    children,
    snapPoints = DEFAULT_SNAP_POINTS,
    index = 0,
    scrollable = false,
    enablePanDownToClose = false,
    onChange,
    backgroundStyle,
    handleIndicatorStyle,
    contentContainerStyle,
    ...rest
  },
  ref
) {
  const memoSnapPoints = useMemo(() => snapPoints, [snapPoints]);

  return (
    <BottomSheet
      ref={ref}
      index={index}
      snapPoints={memoSnapPoints}
      enablePanDownToClose={enablePanDownToClose}
      onChange={onChange}
      backgroundStyle={[styles.sheetBackground, backgroundStyle]}
      handleIndicatorStyle={[styles.handleIndicator, handleIndicatorStyle]}
      {...rest}
    >
      {scrollable ? (
        <BottomSheetScrollView
          contentContainerStyle={[styles.content, contentContainerStyle]}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </BottomSheetScrollView>
      ) : (
        <BottomSheetView style={[styles.content, contentContainerStyle]}>
          {children}
        </BottomSheetView>
      )}
    </BottomSheet>
  );
});

export const MajorelleBottomSheetModal = forwardRef(function MajorelleBottomSheetModal(
  {
    children,
    snapPoints = ['55%', '85%'],
    scrollable = true,
    onDismiss,
    backgroundStyle,
    handleIndicatorStyle,
    contentContainerStyle,
    ...rest
  },
  ref
) {
  const memoSnapPoints = useMemo(() => snapPoints, [snapPoints]);

  const renderBackdrop = useCallback(
    (props) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.72}
        pressBehavior="close"
        style={[props.style, styles.backdrop]}
      />
    ),
    []
  );

  return (
    <BottomSheetModal
      ref={ref}
      snapPoints={memoSnapPoints}
      backdropComponent={renderBackdrop}
      onDismiss={onDismiss}
      backgroundStyle={[styles.sheetBackground, backgroundStyle]}
      handleIndicatorStyle={[styles.handleIndicator, handleIndicatorStyle]}
      {...rest}
    >
      {scrollable ? (
        <BottomSheetScrollView
          contentContainerStyle={[styles.content, contentContainerStyle]}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </BottomSheetScrollView>
      ) : (
        <BottomSheetView style={[styles.content, contentContainerStyle]}>
          {children}
        </BottomSheetView>
      )}
    </BottomSheetModal>
  );
});

export { BottomSheetScrollView, BottomSheetView };

const styles = StyleSheet.create({
  sheetBackground: {
    backgroundColor: '#121A38',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },
  handleIndicator: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#2C3352',
  },
  backdrop: {
    backgroundColor: '#040B2A',
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
});

export default MajorelleBottomSheet;
