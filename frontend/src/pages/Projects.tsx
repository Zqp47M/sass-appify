import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Title,
  Text,
  Button,
  Stack,
  Paper,
  Group,
  Card,
  Badge,
  Loader,
  Alert,
} from '@mantine/core';
import { IconArrowLeft, IconAlertCircle, IconFolder } from '@tabler/icons-react';
import { api } from '../api/client';
import type { Project } from '../types/api';

export function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const response = await api.getProjects();
      setProjects(response.projects);
    } catch (err) {
      setError('Failed to load projects');
      console.error('Error loading projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <Container size="lg" py="xl">
      <Stack gap="lg">
        <Group justify="space-between">
          <div>
            <Title order={2}>Projects</Title>
            <Text c="dimmed" size="sm">
              Manage and view all your projects
            </Text>
          </div>
          <Button
            variant="subtle"
            leftSection={<IconArrowLeft size={16} />}
            onClick={() => navigate('/dashboard')}
          >
            Back to Dashboard
          </Button>
        </Group>

        {error && (
          <Alert icon={<IconAlertCircle size={16} />} color="red">
            {error}
          </Alert>
        )}

        {loading ? (
          <Paper withBorder p="xl" radius="md">
            <Group justify="center">
              <Loader />
              <Text>Loading projects...</Text>
            </Group>
          </Paper>
        ) : projects.length === 0 ? (
          <Paper withBorder p="xl" radius="md">
            <Text ta="center" c="dimmed">
              No projects found
            </Text>
          </Paper>
        ) : (
          <Stack gap="md">
            {projects.map((project) => (
              <Card
                key={project.id}
                shadow="sm"
                padding="lg"
                radius="md"
                withBorder
                style={{ cursor: 'pointer' }}
                onClick={() => navigate(`/projects/${project.id}`)}
              >
                <Group justify="space-between" mb="xs">
                  <Group>
                    <IconFolder size={20} />
                    <Title order={4}>{project.name}</Title>
                  </Group>
                  <Badge color="blue" variant="light">
                    Active
                  </Badge>
                </Group>

                <Text size="sm" c="dimmed" mb="md">
                  {project.description}
                </Text>

                <Group gap="xl">
                  <Text size="xs" c="dimmed">
                    Created: {formatDate(project.createdAt)}
                  </Text>
                  <Text size="xs" c="dimmed">
                    Updated: {formatDate(project.updatedAt)}
                  </Text>
                </Group>
              </Card>
            ))}
          </Stack>
        )}
      </Stack>
    </Container>
  );
}

