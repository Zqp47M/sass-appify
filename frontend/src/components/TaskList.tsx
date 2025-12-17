import { useState } from 'react';
import {
  Stack,
  Paper,
  Group,
  Text,
  Badge,
  ActionIcon,
  Menu,
  Button,
  Modal,
  TextInput,
  Textarea,
  Select,
} from '@mantine/core';
import {
  IconDots,
  IconEdit,
  IconTrash,
  IconCheck,
  IconClock,
  IconPlus,
} from '@tabler/icons-react';
import type { Task } from '../types/api';

interface TaskListProps {
  projectId: string;
  tasks: Task[];
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => Promise<void>;
  onTaskDelete: (taskId: string) => Promise<void>;
  onTaskCreate: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
}

export function TaskList({ projectId, tasks, onTaskUpdate, onTaskDelete, onTaskCreate }: TaskListProps) {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'urgent',
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'done':
        return 'green';
      case 'in-progress':
        return 'blue';
      default:
        return 'gray';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'red';
      case 'high':
        return 'orange';
      case 'medium':
        return 'yellow';
      default:
        return 'gray';
    }
  };

  const handleCreateTask = async () => {
    if (!newTask.title.trim()) return;

    await onTaskCreate({
      projectId,
      title: newTask.title,
      description: newTask.description,
      priority: newTask.priority,
      status: 'todo',
    });

    setNewTask({ title: '', description: '', priority: 'medium' });
    setCreateModalOpen(false);
  };

  return (
    <>
      <Stack gap="md">
        <Group justify="space-between">
          <Text size="lg" fw={600}>Tasks</Text>
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={() => setCreateModalOpen(true)}
            size="sm"
          >
            Add Task
          </Button>
        </Group>

        {tasks.length === 0 ? (
          <Paper withBorder p="xl" radius="md">
            <Text ta="center" c="dimmed">
              No tasks yet. Create your first task!
            </Text>
          </Paper>
        ) : (
          tasks.map((task) => (
            <Paper key={task.id} withBorder p="md" radius="md">
              <Group justify="space-between" align="flex-start">
                <div style={{ flex: 1 }}>
                  <Group gap="xs" mb="xs">
                    <Text fw={600}>{task.title}</Text>
                    <Badge color={getStatusColor(task.status)} size="sm">
                      {task.status}
                    </Badge>
                    <Badge color={getPriorityColor(task.priority)} size="sm" variant="light">
                      {task.priority}
                    </Badge>
                  </Group>
                  {task.description && (
                    <Text size="sm" c="dimmed" mb="xs">
                      {task.description}
                    </Text>
                  )}
                  <Group gap="md">
                    {task.dueDate && (
                      <Group gap={4}>
                        <IconClock size={14} />
                        <Text size="xs" c="dimmed">
                          Due: {new Date(task.dueDate).toLocaleDateString()}
                        </Text>
                      </Group>
                    )}
                    <Text size="xs" c="dimmed">
                      Created: {new Date(task.createdAt).toLocaleDateString()}
                    </Text>
                  </Group>
                </div>

                <Menu shadow="md" width={200}>
                  <Menu.Target>
                    <ActionIcon variant="subtle">
                      <IconDots size={16} />
                    </ActionIcon>
                  </Menu.Target>

                  <Menu.Dropdown>
                    <Menu.Label>Status</Menu.Label>
                    <Menu.Item
                      leftSection={<IconCheck size={14} />}
                      onClick={() => onTaskUpdate(task.id, { status: 'done' })}
                    >
                      Mark as Done
                    </Menu.Item>
                    <Menu.Item
                      onClick={() => onTaskUpdate(task.id, { status: 'in-progress' })}
                    >
                      In Progress
                    </Menu.Item>
                    <Menu.Item
                      onClick={() => onTaskUpdate(task.id, { status: 'todo' })}
                    >
                      To Do
                    </Menu.Item>

                    <Menu.Divider />

                    <Menu.Item
                      leftSection={<IconTrash size={14} />}
                      color="red"
                      onClick={() => onTaskDelete(task.id)}
                    >
                      Delete
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              </Group>
            </Paper>
          ))
        )}
      </Stack>

      <Modal
        opened={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create New Task"
      >
        <Stack gap="md">
          <TextInput
            label="Title"
            placeholder="Task title"
            required
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
          />

          <Textarea
            label="Description"
            placeholder="Task description (optional)"
            value={newTask.description}
            onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
            minRows={3}
          />

          <Select
            label="Priority"
            value={newTask.priority}
            onChange={(value) => setNewTask({ ...newTask, priority: value as any })}
            data={[
              { value: 'low', label: 'Low' },
              { value: 'medium', label: 'Medium' },
              { value: 'high', label: 'High' },
              { value: 'urgent', label: 'Urgent' },
            ]}
          />

          <Group justify="flex-end" gap="sm">
            <Button variant="subtle" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateTask}>Create Task</Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}

