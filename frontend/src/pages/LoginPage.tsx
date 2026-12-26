import React, { useState } from 'react';
import { ArrowLeftOutlined, LockOutlined, UserOutlined } from '@ant-design/icons';
import { Button, Form, Input, message } from 'antd';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (values: { username: string; password: string }) => {
    setLoading(true);
    try {
      await login(values.username, values.password);
      message.success('Đăng nhập thành công.');
      navigate('/admin', { replace: true });
    } catch (error: unknown) {
      const errMsg =
        (error as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Đăng nhập thất bại. Kiểm tra lại tài khoản.';
      message.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4">
      <div className="cosmic-glass w-full max-w-md rounded-3xl p-8 shadow-[0_25px_70px_-15px_rgba(139,92,246,0.4)]">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#c3bfe6] transition-colors hover:text-[#fbfaff]"
          >
            <ArrowLeftOutlined />
            <span>Về trang chủ</span>
          </Link>
          <span className="rounded-full border border-violet-400/40 bg-violet-500/20 px-3 py-0.5 text-[11px] font-medium text-cyan-300">
            Admin Portal
          </span>
        </div>

        <h1 className="m-0 text-2xl font-bold tracking-tight text-[#fbfaff]">
          Đăng nhập quản trị
        </h1>
        <p className="m-0 mt-1.5 text-sm text-[#c3bfe6]">
          Quản lý thư viện ảnh và liên kết dự án cá nhân.
        </p>

        <Form layout="vertical" onFinish={handleSubmit} className="mt-6">
          <Form.Item
            name="username"
            label="Tên đăng nhập"
            rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập' }]}
          >
            <Input
              prefix={<UserOutlined className="text-[#c3bfe6]" />}
              placeholder="admin"
              size="large"
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="Mật khẩu"
            rules={[{ required: true, message: 'Vui lòng nhập mật khẩu' }]}
          >
            <Input.Password
              prefix={<LockOutlined className="text-[#c3bfe6]" />}
              placeholder="••••••••"
              size="large"
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={loading}
            className="mt-2 border-none bg-gradient-to-r from-violet-600 to-fuchsia-600 font-semibold shadow-lg shadow-violet-600/35"
          >
            Đăng nhập
          </Button>
        </Form>
      </div>
    </div>
  );
};
