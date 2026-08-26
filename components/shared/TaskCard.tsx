import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors, TaskPriorityColors } from '@/constants/Colors';
import { format, formatDistanceToNow } from 'date-fns';
import type { Task } from '@/types';

interface TaskCardProps {
  task: Task;
  onPress?: () => void;
  onStart?: () => void;
}

const taskTypeIcons: Record<string, keyof typeof Ionicons.glyphMap> = {
  pick: 'hand-left-outline',
  pack: 'cube-outline',
  receive: 'arrow-down-outline',
  count: 'calculator-outline',
  transfer: 'swap-horizontal-outline',
  putaway: 'arrow-up-outline',
};

export function TaskCard({ task, onPress, onStart }: TaskCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme];
  const priorityColor = TaskPriorityColors[task.priority];

  const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'completed';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: colors.card,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: colorScheme === 'dark' ? 0.2 : 0.04,
        shadowRadius: 4,
        elevation: 2,
        opacity: pressed ? 0.9 : 1,
        borderLeftWidth: 4,
        borderLeftColor: priorityColor.dot,
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 }}>
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            backgroundColor: priorityColor.bg,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons
            name={taskTypeIcons[task.type] || 'document-outline'}
            size={20}
            color={priorityColor.dot}
          />
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text }} numberOfLines={1}>
            {task.title}
          </Text>
          <Text style={{ fontSize: 13, color: colors.textMuted, marginTop: 2 }} numberOfLines={2}>
            {task.description}
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <Badge type="priority" value={task.priority} />
        <Badge type="task" value={task.status} showDot={false} />
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: 12,
          borderTopWidth: 1,
          borderTopColor: colors.borderLight,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Ionicons
            name="time-outline"
            size={16}
            color={isOverdue ? colors.error : colors.textMuted}
          />
          <Text
            style={{
              fontSize: 13,
              color: isOverdue ? colors.error : colors.textSecondary,
              fontWeight: isOverdue ? '600' : '400',
            }}
          >
            {isOverdue ? 'Overdue' : `Due ${formatDistanceToNow(new Date(task.dueDate), { addSuffix: true })}`}
          </Text>
        </View>
        {task.status === 'pending' && !task.staffId && onStart && (
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onStart();
            }}
            style={{
              backgroundColor: colors.primary,
              paddingVertical: 6,
              paddingHorizontal: 12,
              borderRadius: 8,
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: '600', color: '#fff' }}>Start</Text>
          </Pressable>
        )}
        {task.items.length > 0 && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons name="cube-outline" size={14} color={colors.textMuted} />
            <Text style={{ fontSize: 13, color: colors.textSecondary }}>
              {task.items.length} items
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}