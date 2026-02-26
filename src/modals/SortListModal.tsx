import React, { FC, useRef, useState } from 'react';
import ActionSheet, { ActionSheetRef } from 'react-native-actions-sheet';
import { Text, View, StyleSheet, TouchableOpacity } from 'react-native';
import { SortByValue, SortType, SortTypeValue } from '../types/session.ts';
import { selectSortValue, setSort } from '../store/sessionsSlice.ts';
import { useAppDispatch, useAppSelector } from '../store/hooks.ts';
import RadioButton from './components/RadioButton.tsx';

interface Props {
  payload: {
    onClose: () => void;
    onClear: () => void;
    onApply: () => void;
  };
}

const SortListModal: FC<Props> = ({
  payload: { onClear, onClose, onApply },
}) => {
  const actionSheetRef = useRef<ActionSheetRef>(null);

  const sortInitValue = useAppSelector(selectSortValue);
  const dispatch = useAppDispatch();

  const [sortValue, setSortValue] = useState<SortType | undefined>(sortInitValue);

  const onClearAndClose = () => {
    setSortValue(undefined);
    dispatch(setSort(undefined));
    onClose();
    onClear();
  };

  const onApplyAndClose = () => {
    dispatch(setSort(sortValue));
    onClose();
    onApply();
  };

  const onChangeSortValue = (by: SortByValue, type: SortTypeValue) => {
    setSortValue({ by, type });
  };

  const isSortByNewTime =
    !!sortValue && sortValue.by === 'time' && sortValue.type === 'ASC';
  const isSortByOldTime =
    !!sortValue && sortValue.by === 'time' && sortValue.type === 'DESC';
  const isSortByLowSeverity =
    !!sortValue && sortValue.by === 'severity' && sortValue.type === 'ASC';
  const isSortByHighSeverity =
    !!sortValue && sortValue.by === 'severity' && sortValue.type === 'DESC';

  return (
    <ActionSheet
      ref={actionSheetRef}
      onClose={onClose}
      gestureEnabled
      indicatorStyle={s.line}
      containerStyle={s.sheet}
    >
      <View style={s.container}>
        <Text style={s.title}>Сортировка</Text>

        <View style={s.radioButtonsView}>
          <RadioButton
            label="По времени (Сначала новые)"
            onPress={() => onChangeSortValue('time', 'ASC')}
            isSelected={isSortByNewTime}
          />
          <RadioButton
            label="По времени (Сначала старые)"
            onPress={() => onChangeSortValue('time', 'DESC')}
            isSelected={isSortByOldTime}
          />
          <RadioButton
            label="По severity (Сначала хорошие)"
            onPress={() => onChangeSortValue('severity', 'ASC')}
            isSelected={isSortByLowSeverity}
          />
          <RadioButton
            label="По severity (Сначала критические)"
            onPress={() => onChangeSortValue('severity', 'DESC')}
            isSelected={isSortByHighSeverity}
          />
        </View>

        {sortValue && (
          <TouchableOpacity
            style={s.buttonClearTouch}
            onPress={onClearAndClose}
          >
            <Text style={s.buttonAcceptText}>Сбросить</Text>
          </TouchableOpacity>
        )}

        <View style={s.buttons}>
          <TouchableOpacity style={s.buttonCancelTouch} onPress={onClose}>
            <Text style={s.buttonCancelText}>Отмена</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={s.buttonAcceptTouch}
            onPress={onApplyAndClose}
          >
            <Text style={s.buttonAcceptText}>Применить</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ActionSheet>
  );
};

const s = StyleSheet.create({
  container: {
    paddingTop: 8,
    paddingBottom: 32,
    rowGap: 10,
    paddingHorizontal: 20,
  },
  line: {
    backgroundColor: '#000000',
    alignSelf: 'center',
    height: 1,
    width: 30,
    borderRadius: 90,
    marginTop: 10,
  },
  sheet: {
    borderTopColor: '#000000',
    borderLeftColor: '#000000',
    borderRightColor: '#000000',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
  },
  title: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '400',
    textAlign: 'center',
    marginBottom: 24,
  },
  buttons: {
    flexDirection: 'row',
    columnGap: 16,
    marginTop: 6,
  },
  buttonCancelTouch: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    height: 43,
    borderRadius: 90,
    borderColor: '#000000',
    borderWidth: 1,
  },
  buttonCancelText: {
    fontSize: 12,
    color: '#000000',
    fontWeight: '400',
    textAlign: 'center',
  },
  buttonAcceptTouch: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#000000',
    height: 43,
    borderRadius: 90,
    borderColor: '#000000',
    borderWidth: 1,
  },
  buttonAcceptText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '400',
    textAlign: 'center',
  },
  buttonClearTouch: {
    justifyContent: 'center',
    backgroundColor: '#000000',
    height: 43,
    borderRadius: 90,
    borderColor: '#000000',
    borderWidth: 1,
  },
  radioButtonsView: {
    rowGap: 8,
    marginBottom: 12,
  },
  radioButton: {
    flexDirection: 'row',
    columnGap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#000000',
  },
  radioText: {
    fontSize: 14,
  },
  selectedRadioButton: {
    flexDirection: 'row',
    columnGap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#000000',
    backgroundColor: '#000000',
  },
  selectedRadioText: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  circleMain: {
    backgroundColor: '#000000',
    borderRadius: 90,
    height: 15,
    width: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleSecondary: {
    backgroundColor: '#FFFFFF',
    borderRadius: 90,
    height: 8,
    width: 8,
  },
  selectedCircleMain: {
    backgroundColor: '#FFFFFF',
    borderRadius: 90,
    height: 15,
    width: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedCircleSecondary: {
    backgroundColor: '#000000',
    borderRadius: 90,
    height: 8,
    width: 8,
  },
});

export default SortListModal;
