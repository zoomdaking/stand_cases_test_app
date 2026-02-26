import React, { FC } from 'react';
import { Text, View, StyleSheet, TouchableOpacity } from 'react-native';

interface Props {
  isSelected: boolean;
  onPress: () => void;
  label: string;
}

const RadioButton: FC<Props> = ({ isSelected, onPress, label }) => {
  return (
    <TouchableOpacity
      style={!isSelected ? s.radioButton : s.selectedRadioButton}
      onPress={onPress}
    >
      <View style={!isSelected ? s.circleMain : s.selectedCircleMain}>
        <View
          style={!isSelected ? s.circleSecondary : s.selectedCircleSecondary}
        />
      </View>
      <Text style={!isSelected ? s.radioText : s.selectedRadioText}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const s = StyleSheet.create({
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

export default RadioButton;
