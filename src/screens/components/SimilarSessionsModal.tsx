// screens/components/SimilarSessionsModal.tsx

import React, { FC, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  findSimilarSessions,
  selectSessionClusters,
  selectClusteringLoading,
} from '../../store/clusteringSlice';
import { SessionDetailsType } from '../../types/session';
import SequenceDiffViewer from '../../components/SequenceDiffViewer.tsx';

interface Props {
  visible: boolean;
  onClose: () => void;
  targetSessionId: string;
  targetSessionDetails: SessionDetailsType;
  allSessionsDetails: SessionDetailsType[];
  onSelectEvent?: (eventId: string, sessionId: string) => void;
}

const SimilarSessionsModal: FC<Props> = ({
  visible,
  onClose,
  targetSessionId,
  targetSessionDetails,
  allSessionsDetails,
  onSelectEvent,
}) => {
  const dispatch = useAppDispatch();
  const clusters = useAppSelector(state =>
    selectSessionClusters(state, targetSessionId),
  );
  const loading = useAppSelector(selectClusteringLoading);
  const [selectedCluster, setSelectedCluster] = useState<string | null>(null);

  useEffect(() => {
    if (visible && targetSessionId) {
      dispatch(
        findSimilarSessions({
          targetSessionId,
          targetSessionDetails,
          allSessionsDetails,
          threshold: 0.3,
        }),
      );
    }
  }, [
    visible,
    targetSessionId,
    targetSessionDetails,
    allSessionsDetails,
    dispatch,
  ]);

  const handleSelectEvent = (eventIndex: number, sessionId: string) => {
    if (!onSelectEvent) return;

    const session = allSessionsDetails.find(s => s.id === sessionId);
    if (session && session.events[eventIndex]) {
      onSelectEvent(session.events[eventIndex].eventId, sessionId);
    }
  };

  const renderClusterItem = (cluster: any) => (
    <TouchableOpacity
      key={cluster.sessionId}
      style={[
        styles.clusterItem,
        selectedCluster === cluster.sessionId && styles.selectedCluster,
      ]}
      onPress={() => setSelectedCluster(cluster.sessionId)}
    >
      <Text style={styles.clusterId} numberOfLines={1}>
        Сессия {cluster.sessionId}
      </Text>
      <Text style={styles.clusterSimilarity}>
        {(cluster.similarity * 100).toFixed(1)}%
      </Text>
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalContent}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Похожие сессии</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2196f3" />
            <Text style={styles.loadingText}>Анализируем сессии...</Text>
          </View>
        )}

        {!loading && clusters && clusters.length > 0 && (
          <>
            <View style={styles.clustersHeader}>
              <Text style={styles.sectionTitle}>
                Найдено {clusters.length} похожих сессий:
              </Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.clustersScroll}
            >
              <View style={styles.clustersList}>
                {clusters.map(renderClusterItem)}
              </View>
            </ScrollView>

            {selectedCluster && (
              <ScrollView style={styles.diffContainer}>
                <SequenceDiffViewer
                  sessionIdA={targetSessionId}
                  sessionIdB={selectedCluster}
                  diff={
                    clusters.find(c => c.sessionId === selectedCluster)!.diff
                  }
                  similarity={
                    clusters.find(c => c.sessionId === selectedCluster)!
                      .similarity
                  }
                  onSelectEvent={handleSelectEvent}
                />
              </ScrollView>
            )}
          </>
        )}

        {!loading && clusters && clusters.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyText}>Похожих сессий не найдено</Text>
            <Text style={styles.emptySubtext}>
              Попробуйте изменить порог схожести или загрузить больше сессий
            </Text>
          </View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    flex: 1,
    backgroundColor: '#fff',
    marginTop: 60,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fafafa',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 20,
    color: '#666',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 12,
    color: '#666',
    fontSize: 16,
  },
  clustersHeader: {
    padding: 16,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  clustersScroll: {
    maxHeight: 80,
    paddingHorizontal: 16,
  },
  clustersList: {
    flexDirection: 'row',
    gap: 8,
  },
  clusterItem: {
    padding: 10,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    minWidth: 120,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  selectedCluster: {
    backgroundColor: '#e3f2fd',
    borderColor: '#2196f3',
  },
  clusterId: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 2,
    color: '#333',
  },
  clusterSimilarity: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196f3',
  },
  diffContainer: {
    flex: 1,
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});

export default SimilarSessionsModal;
