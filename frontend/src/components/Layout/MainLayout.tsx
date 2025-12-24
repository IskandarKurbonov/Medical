import { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  Layout,
  Menu,
  Button,
  Dropdown,
  Avatar,
  Modal,
  Form,
  Input,
  message,
  Space,
} from 'antd';
import {
  DashboardOutlined,
  UserOutlined,
  TeamOutlined,
  FileTextOutlined,
  MedicineBoxOutlined,
  DatabaseOutlined,
  BellOutlined,
  AuditOutlined,
  SafetyOutlined,
  LogoutOutlined,
  GlobalOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  LockOutlined,
  UserAddOutlined,
  AppstoreOutlined,
  HeartOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '@/store/slices/authSlice';
import { AppDispatch, RootState } from '@/store';
import { useTranslation } from 'react-i18next';
import { Role, Settings } from '@/types';
import { authAPI, settingsAPI } from '@/services/api';
import { applySettings, getLogoUrl } from '@/utils/applySettings';

const { Header, Sider, Content } = Layout;

const MainLayout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { t, i18n } = useTranslation();
  const [collapsed, setCollapsed] = useState(false);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [passwordForm] = Form.useForm();
  const [changingPassword, setChangingPassword] = useState(false);
  const [settings, setSettings] = useState<Settings | null>(null);

  // Load and apply settings
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const { data } = await settingsAPI.get();
        setSettings(data);
        applySettings(data);
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    };
    loadSettings();
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  const handlePasswordChange = async (values: any) => {
    try {
      setChangingPassword(true);
      await authAPI.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      message.success(t('auth.passwordChanged'));
      setPasswordModalVisible(false);
      passwordForm.resetFields();
    } catch (error: any) {
      message.error(error.response?.data?.message || t('common.error'));
    } finally {
      setChangingPassword(false);
    }
  };

  const languageMenu = {
    items: [
      {
        key: 'ru',
        label: (
          <Space>
            <span>🇷🇺</span>
            <span>Русский</span>
          </Space>
        ),
        onClick: () => changeLanguage('ru'),
      },
      {
        key: 'uz',
        label: (
          <Space>
            <span>🇺🇿</span>
            <span>O'zbekcha</span>
          </Space>
        ),
        onClick: () => changeLanguage('uz'),
      },
    ],
  };

  const userMenu = {
    items: [
      {
        key: 'password',
        icon: <LockOutlined />,
        label: t('app.changePassword'),
        onClick: () => setPasswordModalVisible(true),
      },
      {
        type: 'divider' as const,
      },
      {
        key: 'logout',
        icon: <LogoutOutlined />,
        label: t('app.logout'),
        onClick: handleLogout,
        danger: true,
      },
    ],
  };

  // Меню для STAFF пользователей
  const menuItems = user?.role === Role.STAFF ? [
    {
      key: '/my-profile',
      icon: (
        <UserOutlined
          style={{ fontSize: 18, color: collapsed ? '#fff' : '#1890ff' }}
        />
      ),
      label: t('menu.myProfile'),
      onClick: () => navigate('/my-profile'),
    },
    {
      key: '/my-sick-leaves',
      icon: (
        <HeartOutlined style={{ fontSize: 18, color: collapsed ? '#fff' : '#ff4d4f' }} />
      ),
      label: t('menu.mySickLeaves'),
      onClick: () => navigate('/my-sick-leaves'),
    },
    {
      key: '/notifications',
      icon: (
        <BellOutlined style={{ fontSize: 18, color: collapsed ? '#fff' : '#faad14' }} />
      ),
      label: t('menu.notifications'),
      onClick: () => navigate('/notifications'),
    },
  ] : [
    {
      key: '/',
      icon: (
        <DashboardOutlined
          style={{ fontSize: 18, color: collapsed ? '#fff' : '#1890ff' }}
        />
      ),
      label: t('menu.dashboard'),
      onClick: () => navigate('/'),
    },
    {
      key: '/employees',
      icon: (
        <TeamOutlined style={{ fontSize: 18, color: collapsed ? '#fff' : '#52c41a' }} />
      ),
      label: t('menu.employees'),
      onClick: () => navigate('/employees'),
    },
    {
      key: '/employee-cards',
      icon: (
        <MedicineBoxOutlined
          style={{ fontSize: 18, color: collapsed ? '#fff' : '#fa8c16' }}
        />
      ),
      label: t('menu.employeeCards'),
      onClick: () => navigate('/employee-cards'),
    },
    {
      key: '/medical-norms',
      icon: (
        <DatabaseOutlined
          style={{ fontSize: 18, color: collapsed ? '#fff' : '#722ed1' }}
        />
      ),
      label: t('menu.medicalNorms'),
      onClick: () => navigate('/medical-norms'),
    },
    {
      key: '/notifications',
      icon: (
        <BellOutlined style={{ fontSize: 18, color: collapsed ? '#fff' : '#faad14' }} />
      ),
      label: t('menu.notifications'),
      onClick: () => navigate('/notifications'),
    },
  ];

  // Sick Leaves для ADMIN и MEDICAL_STAFF (не для STAFF)
  if (user?.role === Role.ADMIN || user?.role === Role.MEDICAL_STAFF) {
    menuItems.push({
      key: '/sick-leaves',
      icon: (
        <HeartOutlined style={{ fontSize: 18, color: collapsed ? '#fff' : '#ff4d4f' }} />
      ),
      label: t('menu.sickLeaves'),
      onClick: () => navigate('/sick-leaves'),
    });
  }

  if (user?.role === Role.ADMIN) {
    menuItems.push(
      {
        key: '/users',
        icon: (
          <UserOutlined style={{ fontSize: 18, color: collapsed ? '#fff' : '#eb2f96' }} />
        ),
        label: t('menu.users'),
        onClick: () => navigate('/users'),
      },
      {
        key: '/field-templates',
        icon: (
          <FileTextOutlined
            style={{ fontSize: 18, color: collapsed ? '#fff' : '#13c2c2' }}
          />
        ),
        label: t('menu.fieldTemplates'),
        onClick: () => navigate('/field-templates'),
      },
      {
        key: '/card-templates',
        icon: (
          <AppstoreOutlined
            style={{ fontSize: 18, color: collapsed ? '#fff' : '#1890ff' }}
          />
        ),
        label: t('menu.cardTemplates'),
        onClick: () => navigate('/card-templates'),
      },
      {
        key: '/audit-log',
        icon: (
          <AuditOutlined
            style={{ fontSize: 18, color: collapsed ? '#fff' : '#2f54eb' }}
          />
        ),
        label: t('menu.auditLog'),
        onClick: () => navigate('/audit-log'),
      },
      {
        key: '/backup',
        icon: (
          <SafetyOutlined
            style={{ fontSize: 18, color: collapsed ? '#fff' : '#f5222d' }}
          />
        ),
        label: t('menu.backup'),
        onClick: () => navigate('/backup'),
      },
      {
        key: '/settings',
        icon: (
          <SettingOutlined
            style={{ fontSize: 18, color: collapsed ? '#fff' : '#13c2c2' }}
          />
        ),
        label: t('menu.settings'),
        onClick: () => navigate('/settings'),
      }
    );
  }

  const getInitials = (firstName?: string, lastName?: string) => {
    const first = firstName?.charAt(0) || '';
    const last = lastName?.charAt(0) || '';
    return `${first}${last}`.toUpperCase();
  };

  return (
    <Layout style={{ minHeight: '100vh', fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        breakpoint="lg"
        width={240}
        collapsedWidth={64}
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          boxShadow: '2px 0 8px rgba(0,0,0,0.05)',
        }}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: collapsed ? 16 : 20,
            fontWeight: 700,
            padding: '0 16px',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          {collapsed ? (
            <MedicineBoxOutlined style={{ fontSize: 24 }} />
          ) : getLogoUrl(settings, 'sidebar') ? (
            <img
              src={getLogoUrl(settings, 'sidebar')!}
              alt="Logo"
              style={{ maxWidth: '100%', maxHeight: 50, objectFit: 'contain' }}
            />
          ) : (
            t('app.title')
          )}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          items={menuItems}
          style={{ borderRight: 0, marginTop: 8 }}
        />
      </Sider>
      <Layout style={{ marginLeft: collapsed ? 64 : 240, transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)' }}>
        <Header
          style={{
            background: '#fff',
            padding: '0 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            position: 'sticky',
            top: 0,
            zIndex: 999,
          }}
        >
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{
              fontSize: 18,
              width: 48,
              height: 48,
            }}
          />
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <Dropdown menu={languageMenu} placement="bottomRight">
              <Button
                icon={<GlobalOutlined />}
                style={{ borderRadius: 8, height: 40 }}
              >
                {i18n.language === 'uz' ? '🇺🇿' : '🇷🇺'}
              </Button>
            </Dropdown>
            <Dropdown menu={userMenu} placement="bottomRight" trigger={['click']}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  cursor: 'pointer',
                  padding: '4px 12px',
                  borderRadius: 8,
                  transition: 'all 0.3s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#f5f5f5';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                <Avatar
                  size={40}
                  style={{
                    backgroundColor: '#1890ff',
                    fontSize: 16,
                    fontWeight: 600,
                  }}
                  icon={!user?.firstName && <UserAddOutlined />}
                >
                  {getInitials(user?.firstName, user?.lastName)}
                </Avatar>
                <div style={{ textAlign: 'left', lineHeight: 1.4 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>
                    {user?.firstName} {user?.lastName}
                  </div>
                  <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                    {user?.role === Role.ADMIN
                      ? t('users.admin')
                      : user?.role === Role.MEDICAL_STAFF
                      ? t('users.medicalStaff')
                      : t('users.staff')}
                  </div>
                </div>
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content
          style={{
            padding: '24px',
            minHeight: 280,
            background: '#f0f2f5',
          }}
        >
          <Outlet />
        </Content>
      </Layout>

      {/* Password Change Modal */}
      <Modal
        title={
          <Space>
            <LockOutlined style={{ color: '#1890ff' }} />
            <span style={{ fontSize: 18, fontWeight: 600 }}>
              {t('app.changePassword')}
            </span>
          </Space>
        }
        open={passwordModalVisible}
        onCancel={() => {
          setPasswordModalVisible(false);
          passwordForm.resetFields();
        }}
        onOk={() => passwordForm.submit()}
        confirmLoading={changingPassword}
        okText={t('common.save')}
        cancelText={t('common.cancel')}
        width={500}
      >
        <Form
          form={passwordForm}
          layout="vertical"
          onFinish={handlePasswordChange}
          style={{ marginTop: 24 }}
        >
          <Form.Item
            name="currentPassword"
            label={t('auth.currentPassword')}
            rules={[
              { required: true, message: t('users.passwordRequired') },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#bfbfbf' }} />}
              placeholder={t('auth.currentPassword')}
              size="large"
              style={{ borderRadius: 8 }}
            />
          </Form.Item>
          <Form.Item
            name="newPassword"
            label={t('auth.newPassword')}
            rules={[
              { required: true, message: t('users.passwordRequired') },
              { min: 6, message: t('users.passwordMin') },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#bfbfbf' }} />}
              placeholder={t('users.passwordPlaceholder')}
              size="large"
              style={{ borderRadius: 8 }}
            />
          </Form.Item>
          <Form.Item
            name="confirmPassword"
            label={t('auth.confirmPassword')}
            dependencies={['newPassword']}
            rules={[
              { required: true, message: t('users.passwordRequired') },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error(t('auth.passwordMismatch')));
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#bfbfbf' }} />}
              placeholder={t('auth.confirmPassword')}
              size="large"
              style={{ borderRadius: 8 }}
            />
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
};

export default MainLayout;
