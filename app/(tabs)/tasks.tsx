import React, { useEffect, useState, useCallback, useRef } from 'react';
import { View, Text, ScrollView, RefreshControl, Pressable, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { TaskCard } from '@/components/shared/TaskCard';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuthStore } from '@/store/useAuthStore';
import { useStore } from '@/store/useStore';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import type { TaskStatus, TaskPriority } from '@/types';

const statusFilters: { value: TaskStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

export default function TasksScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme];

  const { user } = useAuthStore();
  const { tasks, isLoading, fetchTasks, updateTaskStatus, assignTask } = useStore();

  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchTasks();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchTasks();
    setRefreshing(false);
  }, []);

  const filteredTasks = tasks.filter((task) => {
    if (statusFilter === 'all') return true;
    return task.status === statusFilter;
  });

  const myTasks = filteredTasks.filter((t) => t.staffId === user?.id);
  const availableTasks = filteredTasks.filter((t) => !t.staffId && t.status === 'pending');

  const handleStartTask = async (taskId: string) => {
    if (user?.id) {
      await assignTask(taskId, user.id);
    }
  };

  const handleCompleteTask = async (taskId: string) => {
    await updateTaskStatus(taskId, 'completed');
  };

  const taskStats = {
    total: tasks.length,
    myActive: tasks.filter((t) => t.staffId === user?.id && t.status !== 'completed').length,
    available: tasks.filter((t) => !t.staffId && t.status === 'pending').length,
    completed: tasks.filter((t) => t.status === 'completed').length,
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <LinearGradient
        colors={['#2563eb', '#3b82f6', '#60a5fa']}
        style={{ paddingTop: insets.top, paddingBottom: 24 }}
      >
        <View style={{ paddingHorizontal: 20, paddingTop: 16 }}>
          <Text style={{ fontSize: 28, fontWeight: '800', color: '#fff' }}>Tasks</Text>
          <Text style={{ fontSize: 15, color: 'rgba(255,255,255,0.8)', marginTop: 4 }}>
            Manage your warehouse operations
          </Text>

          {/* Quick Stats */}
          <View style={{ flexDirection: 'row', marginTop: 20, gap: 10 }}>
            {[
              { label: 'My Active', value: taskStats.myActive, icon: 'person-outline' },
              { label: 'Available', value: taskStats.available, icon: 'add-circle-outline' },
              { label: 'Completed', value: taskStats.completed, icon: 'checkmark-circle-outline' },
            ].map((stat, index) => (
              <View
                key={index}
                style={{
                  flex: 1,
                  backgroundColor: 'rgba(255,255,255,0.15)',
                  borderRadius: 12,
                  padding: 12,
                  alignItems: 'center',
                }}
              >
                <Ionicons name={stat.icon as any} size={20} color="#fff" />
                <Text style={{ fontSize: 20, fontWeight: '700', color: '#fff', marginTop: 4 }}>
                  {stat.value}
                </Text>
                <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)' }}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>
      </LinearGradient>

      {/* Filter Tabs */}
      <View style={{ backgroundColor: colors.card, paddingVertical: 12, paddingHorizontal: 20 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {statusFilters.map((filter) => (
              <Pressable
                key={filter.value}
                onPress={() => setStatusFilter(filter.value)}
                style={{
                  paddingVertical: 8,
                  paddingHorizontal: 16,
                  borderRadius: 20,
                  backgroundColor:
                    statusFilter === filter.value ? colors.primary : colors.backgroundSecondary,
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '600',
                    color: statusFilter === filter.value ? '#fff' : colors.textSecondary,
                  }}
                >
                  {filter.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <Animated.View style={{ opacity: fadeAnim }}>
          {/* My Tasks */}
          {myTasks.length > 0 && (
            <View style={{ marginBottom: 24 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                <Ionicons name="person" size={20} color={colors.primary} />
                <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text, marginLeft: 8 }}>
                  My Tasks
                </Text>
              </View>
              {myTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onPress={() => {
                    if (task.status === 'in_progress') {
                      handleCompleteTask(task.id);
                    }
                  }}
                />
              ))}
            </View>
          )}

          {/* Available Tasks */}
          {availableTasks.length > 0 && (
            <View style={{ marginBottom: 24 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                <Ionicons name="add-circle" size={20} color={colors.success} />
                <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text, marginLeft: 8 }}>
                  Available Tasks
                </Text>
              </View>
              {availableTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onStart={() => handleStartTask(task.id)}
                />
              ))}
            </View>
          )}

          {/* All Other Tasks */}
          {filteredTasks.filter((t) => t.staffId && t.staffId !== user?.id).length > 0 && (
            <View>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                <Ionicons name="people" size={20} color={colors.accent} />
                <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text, marginLeft: 8 }}>
                  Team Tasks
                </Text>
              </View>
              {filteredTasks
                .filter((t) => t.staffId && t.staffId !== user?.id)
                .map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
            </View>
          )}

          {/* Empty State */}
          {filteredTasks.length === 0 && !isLoading && (
            <Card variant="outlined" padding="lg">
              <View style={{ alignItems: 'center', paddingVertical: 32 }}>
                <Ionicons name="checkbox-outline" size={56} color={colors.textMuted} />
                <Text style={{ fontSize: 18, fontWeight: '600', color: colors.text, marginTop: 16 }}>
                  No tasks found
                </Text>
                <Text style={{ fontSize: 14, color: colors.textMuted, marginTop: 4, textAlign: 'center' }}>
                  {statusFilter === 'all'
                    ? 'There are no tasks assigned yet'
                    : `No ${statusFilter.replace('_', ' ')} tasks`}
                </Text>
              </View>
            </Card>
          )}

          {/* Loading State */}
          {isLoading && (
            <>
              {[1, 2, 3].map((i) => (
                <View
                  key={i}
                  style={{
                    backgroundColor: colors.card,
                    borderRadius: 16,
                    padding: 16,
                    marginBottom: 12,
                  }}
                >
                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <Skeleton width={40} height={40} borderRadius={10} />
                    <View style={{ flex: 1, gap: 8 }}>
                      <Skeleton height={18} width="70%" />
                      <Skeleton height={14} width="90%" />
                    </View>
                  </View>
                </View>
              ))}
            </>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}