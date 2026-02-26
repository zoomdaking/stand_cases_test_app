export type CounterState = {
  value: number;
};

const initialCounterState: CounterState = { value: 0 };

type CounterAction =
  | { type: 'counter/increment' }
  | { type: 'counter/decrement' }
  | { type: 'counter/addBy'; payload: number };

export function counterReducer(
  state: CounterState = initialCounterState,
  action: CounterAction,
): CounterState {
  switch (action.type) {
    case 'counter/increment':
      return { value: state.value + 1 };
    case 'counter/decrement':
      return { value: state.value - 1 };
    case 'counter/addBy':
      return { value: state.value + action.payload };
    default:
      return state;
  }
}
