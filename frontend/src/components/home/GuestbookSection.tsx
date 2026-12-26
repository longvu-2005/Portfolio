import React, { useEffect, useState } from 'react';
import { MessageOutlined, SendOutlined } from '@ant-design/icons';
import { Button, Form, Input, message } from 'antd';
import { guestbookApi } from '../../api/guestbookApi';
import { GuestbookEntry } from '../../types';
import { Reveal } from '../ui/Reveal';
import { SpotlightCard } from '../ui/SpotlightCard';

export const GuestbookSection: React.FC = () => {
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm<{ authorName: string; message: string }>();

  useEffect(() => {
    guestbookApi
      .getApproved()
      .then(setEntries)
      .catch(() => {
        // Ignore silently if offline
      });
  }, []);

  const handleSubmit = async (values: { authorName: string; message: string }) => {
    setSubmitting(true);
    try {
      await guestbookApi.submit({
        authorName: values.authorName.trim(),
        message: values.message.trim(),
      });
      message.success('Cảm ơn bạn! Lời nhắn đang chờ Long Vũ duyệt.');
      form.resetFields();
    } catch {
      message.error('Không thể gửi lời nhắn lúc này.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="guestbook" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <Reveal className="mb-8">
        <p className="m-0 text-xs font-semibold uppercase tracking-widest text-[var(--accent-2)]">
          Visitor Notes
        </p>
        <h2 className="m-0 mt-1.5 text-2xl font-bold tracking-tight text-[var(--text-main)] sm:text-3xl">
          Lưu bút ghé thăm
        </h2>
      </Reveal>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form Leave a Note */}
        <Reveal delayMs={80} className="lg:col-span-5">
          <SpotlightCard className="rounded-3xl p-6">
            <h3 className="m-0 flex items-center gap-2 text-base font-bold text-[var(--text-main)]">
              <MessageOutlined className="text-[var(--accent-2)]" />
              <span>Để lại vài dòng nhắn nhủ</span>
            </h3>
            <p className="m-0 mt-1 text-xs text-[var(--text-muted)]">
              Lời nhắn sẽ hiển thị công khai sau khi được duyệt.
            </p>

            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              className="mt-4"
            >
              <Form.Item
                name="authorName"
                label="Tên của bạn"
                rules={[{ required: true, message: 'Vui lòng nhập tên của bạn' }]}
              >
                <Input maxLength={100} placeholder="VD: Minh Anh" />
              </Form.Item>

              <Form.Item
                name="message"
                label="Lời nhắn"
                rules={[{ required: true, message: 'Vui lòng nhập lời nhắn' }]}
              >
                <Input.TextArea
                  rows={3}
                  maxLength={500}
                  placeholder="Gửi một lời chào hoặc cảm nhận của bạn..."
                />
              </Form.Item>

              <Button
                type="primary"
                htmlType="submit"
                shape="round"
                icon={<SendOutlined />}
                loading={submitting}
                block
              >
                Gửi lưu bút
              </Button>
            </Form>
          </SpotlightCard>
        </Reveal>

        {/* Approved Entries Grid */}
        <Reveal delayMs={160} className="lg:col-span-7">
          {entries.length === 0 ? (
            <div className="cosmic-glass flex h-full min-h-[220px] items-center justify-center rounded-3xl p-8 text-center text-sm text-[var(--text-muted)]">
              Hãy là người đầu tiên để lại lưu bút cho Long Vũ nhé!
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {entries.slice(0, 6).map((entry) => (
                <SpotlightCard key={entry.Id} className="rounded-2xl p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[var(--text-main)]">
                      {entry.AuthorName}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {new Date(entry.CreatedAt).toLocaleDateString('vi-VN', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <p className="m-0 mt-2 whitespace-pre-line text-xs leading-relaxed text-[var(--text-muted)]">
                    {entry.Message}
                  </p>
                </SpotlightCard>
              ))}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
};
