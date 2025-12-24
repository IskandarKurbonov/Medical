import { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Avatar,
  Button,
  Upload,
  message,
  Spin,
  Typography,
  Modal,
  Form,
  Input,
  Tag,
  Table,
  Empty,
  Tabs,
} from 'antd';
import {
  UserOutlined,
  EditOutlined,
  CameraOutlined,
  MedicineBoxOutlined,
  HeartOutlined,
  CalendarOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { profileAPI, sickLeavesAPI } from '@/services/api';
import type { Employee, EmployeeCard, SickLeave, CardField } from '@/types';
import { FieldCategory } from '@/types';
import FieldValueWithNorm from '@/components/FieldValueWithNorm';

const { Title, Text } = Typography;

const MyProfile = () => {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Employee | null>(null);
  const [cards, setCards] = useState<EmployeeCard[]>([]);
  const [sickLeaves, setSickLeaves] = useState<SickLeave[]>([]);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [profileRes, cardsRes, sickLeavesRes] = await Promise.all([
        profileAPI.getMe(),
        profileAPI.getMyCards(),
        sickLeavesAPI.getAll(),
      ]);
      setProfile(profileRes.data);
      setCards(cardsRes.data);
      setSickLeaves(sickLeavesRes.data);
    } catch (error) {
      message.error('Ошибка загрузки данных');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUpload = async (file: File) => {
    try {
      setUploadingPhoto(true);
      await profileAPI.uploadPhoto(file);
      message.success('Фото успешно загружено');
      fetchData();
    } catch (error) {
      message.error('Ошибка загрузки фото');
    } finally {
      setUploadingPhoto(false);
    }
    return false;
  };

  const handleEditProfile = () => {
    form.setFieldsValue({
      firstName: profile?.firstName,
      lastName: profile?.lastName,
      middleName: profile?.middleName,
      position: profile?.position,
      phone: profile?.phone,
      department: profile?.department,
    });
    setEditModalVisible(true);
  };

  const handleSaveProfile = async (values: any) => {
    try {
      await profileAPI.updateMe(values);
      message.success('Профиль успешно обновлен');
      setEditModalVisible(false);
      fetchData();
    } catch (error) {
      message.error('Ошибка обновления профиля');
    }
  };

  const getNextExamDate = () => {
    if (cards.length === 0) return null;
    const latestCard = cards[0];
    return latestCard.nextExamDate;
  };

  const getLatestMedicalData = (): CardField[] => {
    if (cards.length === 0) return [];
    const latestCard = cards[0];
    return (latestCard.cardFields || []).filter(
      (field: CardField) => field.category === FieldCategory.MEDICAL_DATA
    );
  };

  const getLatestEsmoData = (): CardField[] => {
    if (cards.length === 0) return [];
    const latestCard = cards[0];
    return (latestCard.cardFields || []).filter(
      (field: CardField) => field.category === FieldCategory.ESMO
    );
  };

  const medicalDataColumns = [
    {
      title: 'Показатель',
      dataIndex: 'fieldName',
      key: 'fieldName',
      render: (text: string) => <Text strong>{text}</Text>,
    },
    {
      title: 'Значение',
      dataIndex: 'fieldValue',
      key: 'fieldValue',
      render: (value: string, record: CardField) => (
        <FieldValueWithNorm fieldName={record.fieldName} fieldValue={value} />
      ),
    },
  ];

  const sickLeavesColumns = [
    {
      title: 'Период',
      key: 'period',
      render: (_: any, record: SickLeave) => (
        <div>
          <div>
            {new Date(record.startDate).toLocaleDateString('ru-RU')} -{' '}
            {new Date(record.endDate).toLocaleDateString('ru-RU')}
          </div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {Math.ceil(
              (new Date(record.endDate).getTime() -
                new Date(record.startDate).getTime()) /
                (1000 * 60 * 60 * 24)
            )}{' '}
            дней
          </Text>
        </div>
      ),
    },
    {
      title: 'Статус',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors = {
          PENDING: 'orange',
          APPROVED: 'green',
          REJECTED: 'red',
        };
        const labels = {
          PENDING: 'Ожидает',
          APPROVED: 'Одобрено',
          REJECTED: 'Отклонено',
        };
        return <Tag color={colors[status as keyof typeof colors]}>{labels[status as keyof typeof labels]}</Tag>;
      },
    },
    {
      title: 'Причина',
      dataIndex: 'reason',
      key: 'reason',
      render: (text: string) => text || '-',
    },
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  const nextExamDate = getNextExamDate();
  const medicalData = getLatestMedicalData();
  const esmoData = getLatestEsmoData();

  return (
    <div style={{ padding: 24, maxWidth: 1400, margin: '0 auto' }}>
      {/* Header Card with Profile Info */}
      <Card
        style={{
          borderRadius: 16,
          marginBottom: 24,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          border: 'none',
        }}
        styles={{ body: { padding: 32 } }}
      >
        <Row gutter={24} align="middle">
          <Col>
            <div style={{ position: 'relative' }}>
              <Avatar
                size={120}
                src={profile?.photoUrl ? import.meta.env.VITE_API_URL?.replace('/api', '') + profile.photoUrl : undefined}
                icon={!profile?.photoUrl && <UserOutlined />}
                style={{
                  border: '4px solid rgba(255,255,255,0.3)',
                  boxShadow: '0 8px 16px rgba(0,0,0,0.2)',
                }}
              />
              <Upload
                accept="image/*"
                showUploadList={false}
                beforeUpload={handlePhotoUpload}
              >
                <Button
                  type="primary"
                  shape="circle"
                  icon={<CameraOutlined />}
                  loading={uploadingPhoto}
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
                  }}
                />
              </Upload>
            </div>
          </Col>
          <Col flex={1}>
            <div style={{ color: '#fff' }}>
              <Title level={2} style={{ color: '#fff', margin: 0, marginBottom: 12 }}>
                {profile?.firstName} {profile?.lastName} {profile?.middleName}
              </Title>
              <Row gutter={[16, 8]}>
                <Col span={12}>
                  <Text style={{ color: 'rgba(255,255,255,0.9)' }}>
                    <strong>Должность:</strong> {profile?.position || 'Не указано'}
                  </Text>
                </Col>
                <Col span={12}>
                  <Text style={{ color: 'rgba(255,255,255,0.9)' }}>
                    <strong>Отдел:</strong> {profile?.department || 'Не указано'}
                  </Text>
                </Col>
                <Col span={12}>
                  <Text style={{ color: 'rgba(255,255,255,0.9)' }}>
                    <strong>Телефон:</strong> {profile?.phone || 'Не указан'}
                  </Text>
                </Col>
                <Col span={12}>
                  <Text style={{ color: 'rgba(255,255,255,0.9)' }}>
                    <strong>Email:</strong> {profile?.email || 'Не указан'}
                  </Text>
                </Col>
              </Row>
            </div>
          </Col>
          <Col>
            <Button
              type="default"
              icon={<EditOutlined />}
              size="large"
              onClick={handleEditProfile}
              style={{
                borderRadius: 8,
                background: 'rgba(255,255,255,0.2)',
                border: '1px solid rgba(255,255,255,0.3)',
                color: '#fff',
              }}
            >
              Редактировать
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Next Exam Alert */}
      {nextExamDate && (
        <Card
          style={{
            borderRadius: 12,
            marginBottom: 24,
            borderLeft: '4px solid #faad14',
          }}
        >
          <Row align="middle" gutter={16}>
            <Col>
              <CalendarOutlined style={{ fontSize: 32, color: '#faad14' }} />
            </Col>
            <Col flex={1}>
              <Title level={4} style={{ margin: 0 }}>
                Следующее обследование
              </Title>
              <Text type="secondary">
                Запланировано на {new Date(nextExamDate).toLocaleDateString('ru-RU')}
              </Text>
            </Col>
          </Row>
        </Card>
      )}

      {/* Tabs with Medical Data */}
      <Card style={{ borderRadius: 12 }} styles={{ body: { padding: 0 } }}>
        <Tabs
          defaultActiveKey="medical"
          size="large"
          style={{ padding: '0 24px' }}
          items={[
            {
              key: 'medical',
              label: (
                <span>
                  <MedicineBoxOutlined />
                  Медицинские данные
                </span>
              ),
              children: (
                <div style={{ padding: '0 24px 24px' }}>
                  {medicalData.length > 0 ? (
                    <Table
                      dataSource={medicalData}
                      columns={medicalDataColumns}
                      pagination={false}
                      rowKey="id"
                    />
                  ) : (
                    <Empty description="Нет медицинских данных" />
                  )}
                </div>
              ),
            },
            {
              key: 'esmo',
              label: (
                <span>
                  <HeartOutlined />
                  Показатели ЭСМО
                </span>
              ),
              children: (
                <div style={{ padding: '0 24px 24px' }}>
                  {esmoData.length > 0 ? (
                    <Table
                      dataSource={esmoData}
                      columns={medicalDataColumns}
                      pagination={false}
                      rowKey="id"
                    />
                  ) : (
                    <Empty description="Нет показателей ЭСМО" />
                  )}
                </div>
              ),
            },
            {
              key: 'sickLeaves',
              label: (
                <span>
                  <FileTextOutlined />
                  Больничные листы
                </span>
              ),
              children: (
                <div style={{ padding: '0 24px 24px' }}>
                  {sickLeaves.length > 0 ? (
                    <Table
                      dataSource={sickLeaves}
                      columns={sickLeavesColumns}
                      pagination={false}
                      rowKey="id"
                    />
                  ) : (
                    <Empty description="Нет больничных листов" />
                  )}
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* Edit Profile Modal */}
      <Modal
        title="Редактировать профиль"
        open={editModalVisible}
        onCancel={() => setEditModalVisible(false)}
        onOk={() => form.submit()}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSaveProfile}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="lastName" label="Фамилия" rules={[{ required: true, message: 'Введите фамилию' }]}>
                <Input size="large" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="firstName" label="Имя" rules={[{ required: true, message: 'Введите имя' }]}>
                <Input size="large" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="middleName" label="Отчество">
            <Input size="large" />
          </Form.Item>
          <Form.Item name="position" label="Должность">
            <Input size="large" placeholder="Например: Инженер связи" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="department" label="Отдел">
                <Input size="large" placeholder="Например: IT отдел" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="phone" label="Телефон">
                <Input size="large" placeholder="+998 90 123 45 67" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
};

export default MyProfile;
