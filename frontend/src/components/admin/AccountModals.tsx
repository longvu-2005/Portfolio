import React, { useState } from 'react';
import { KeyOutlined, LockOutlined, UserAddOutlined, UserOutlined } from '@ant-design/icons';
import { Form, Input, Modal, message } from 'antd';
import { authApi } from '../../api/authApi';

interface CreateAccountModalProps {
  open: boolean;
  onCancel: () => void;
  onCreated: () => void;
}

export const CreateAccountModal: React.FC<CreateAccountModalProps> = ({
  open,
  onCancel,
  onCreated,
}) => {
  const [form] = Form.useForm<{
    username: string;
    fullName: string;
    password: string;
    confirmPassword: string;
  }>();
  const [submitting, setSubmitting] = useState(false);

  const handleFinish = async (values: {
    username: string;
    fullName: string;
    password: string;
  }) => {
    setSubmitting(true);
    try {
      await authApi.createUser({
        username: values.username.trim(),
        fullName: values.fullName.trim(),
        password: values.password,
      });
      message.success(`Đã tạo tài khoản Admin "${values.username.trim()}".`);
      form.resetFields();
      onCreated();
      onCancel();
    } catch (error: unknown) {
      const errMsg =
        (error as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Không thể tạo tài khoản.';
      message.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={submitting}
      title={
        <span className="inline-flex items-center gap-2">
          <UserAddOutlined />
          <span>Tạo tài khoản Admin mới</span>
        </span>
      }
      okText="Tạo tài khoản"
      cancelText="Hủy"
      destroyOnClose
    >
      <Form form={form} layout="vertical" onFinish={handleFinish} className="mt-4">
        <Form.Item
          name="username"
          label="Tên đăng nhập"
          rules={[
            { required: true, message: 'Vui lòng nhập tên đăng nhập' },
            { min: 3, message: 'Tên đăng nhập tối thiểu 3 ký tự' },
          ]}
        >
          <Input prefix={<UserOutlined />} placeholder="VD: longadmin" />
        </Form.Item>

        <Form.Item
          name="fullName"
          label="Họ và tên"
          rules={[{ required: true, message: 'Vui lòng nhập họ tên' }]}
        >
          <Input placeholder="VD: Long Vũ" />
        </Form.Item>

        <Form.Item
          name="password"
          label="Mật khẩu"
          rules={[
            { required: true, message: 'Vui lòng nhập mật khẩu' },
            { min: 6, message: 'Mật khẩu tối thiểu 6 ký tự' },
          ]}
        >
          <Input.Password prefix={<LockOutlined />} placeholder="Tối thiểu 6 ký tự" />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          label="Xác nhận mật khẩu"
          dependencies={['password']}
          rules={[
            { required: true, message: 'Vui lòng xác nhận mật khẩu' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('password') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('Mật khẩu xác nhận không khớp'));
              },
            }),
          ]}
        >
          <Input.Password prefix={<LockOutlined />} placeholder="Nhập lại mật khẩu" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

interface ChangePasswordModalProps {
  open: boolean;
  onCancel: () => void;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  open,
  onCancel,
}) => {
  const [form] = Form.useForm<{
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
  }>();
  const [submitting, setSubmitting] = useState(false);

  const handleFinish = async (values: {
    currentPassword: string;
    newPassword: string;
  }) => {
    setSubmitting(true);
    try {
      await authApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      message.success('Đổi mật khẩu thành công.');
      form.resetFields();
      onCancel();
    } catch (error: unknown) {
      const errMsg =
        (error as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Đổi mật khẩu thất bại.';
      message.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={submitting}
      title={
        <span className="inline-flex items-center gap-2">
          <KeyOutlined />
          <span>Đổi mật khẩu</span>
        </span>
      }
      okText="Cập nhật mật khẩu"
      cancelText="Hủy"
      destroyOnClose
    >
      <Form form={form} layout="vertical" onFinish={handleFinish} className="mt-4">
        <Form.Item
          name="currentPassword"
          label="Mật khẩu hiện tại"
          rules={[{ required: true, message: 'Vui lòng nhập mật khẩu hiện tại' }]}
        >
          <Input.Password prefix={<LockOutlined />} placeholder="••••••••" />
        </Form.Item>

        <Form.Item
          name="newPassword"
          label="Mật khẩu mới"
          rules={[
            { required: true, message: 'Vui lòng nhập mật khẩu mới' },
            { min: 6, message: 'Mật khẩu mới tối thiểu 6 ký tự' },
          ]}
        >
          <Input.Password prefix={<LockOutlined />} placeholder="Tối thiểu 6 ký tự" />
        </Form.Item>

        <Form.Item
          name="confirmNewPassword"
          label="Xác nhận mật khẩu mới"
          dependencies={['newPassword']}
          rules={[
            { required: true, message: 'Vui lòng xác nhận mật khẩu mới' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('newPassword') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('Mật khẩu xác nhận không khớp'));
              },
            }),
          ]}
        >
          <Input.Password prefix={<LockOutlined />} placeholder="Nhập lại mật khẩu mới" />
        </Form.Item>
      </Form>
    </Modal>
  );
};
