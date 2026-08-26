import React from 'react';
import { View, Text } from 'react-native';
import { StatusColors, TaskPriorityColors, TaskStatusColors } from '@/constants/Colors';
import type { InventoryStatus, TaskPriority, TaskStatus } from '@/types';

type BadgeType = 'inventory' | 'priority' | 'task';

interface BadgeProps {
  type: BadgeType;
  value: InventoryStatus | TaskPriority | TaskStatus;
  showDot?: boolean;
}

const labels: Record<string, string> = {
  in_stock: 'In Stock',
  low_stock: 'Low Stock',
  out_of_stock: 'Out of Stock',
  damaged: 'Damaged',
  quarantined: 'Quarantined',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
  on_hold: 'On Hold',
};

export function Badge({ type, value, showDot = true }: BadgeProps) {
  let colors: { bg: string; text: string; dot?: string };

  switch (type) {
    case 'inventory':
      colors = StatusColors[value as InventoryStatus];
      break;
    case 'priority':
      colors = TaskPriorityColors[value as TaskPriority];
      break;
    case 'task':
      colors = TaskStatusColors[value as TaskStatus];
      break;
    default:
      colors = { bg: '#f1f5f9', text: '#475569', dot: '#94a3b8' };
  }

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.bg,
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 20,
        gap: 6,
      }}
    >
      {showDot && colors.dot && (
        <View
          style={{
            width: 6,
            height: 6,
            borderRadius: 3,
            backgroundColor: colors.dot,
          }}
        />
      )}
      <Text style={{ fontSize: 12, fontWeight: '600', color: colors.text }}>
        {labels[value] || value}
      </Text>
    </View>
  );
}