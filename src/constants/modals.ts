import { registerSheet, SheetDefinition } from 'react-native-actions-sheet';
import FilterListModal from '../modals/FilterListModal.tsx';
import SortListModal from '../modals/SortListModal.tsx';

enum modals {
  Sort = 'Sort',
  Filter = 'Filter',
}

declare module 'react-native-actions-sheet' {
  interface Sheets {
    Sort: SheetDefinition<{
      payload: {
        onClose: () => void;
        onClear: () => void;
        onApply: () => void;
      };
    }>;
    Filter: SheetDefinition<{
      payload: {
        onClose: () => void;
        onClear: () => void;
        onApply: () => void;
      };
    }>;
  }
}

registerSheet(modals.Sort, SortListModal);
registerSheet(modals.Filter, FilterListModal);

export default modals;
