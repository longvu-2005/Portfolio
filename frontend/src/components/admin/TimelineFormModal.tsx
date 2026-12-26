import React, { useEffect } from 'react';
import { Form, Input, InputNumber, Modal, Select } from 'antd';
import { TimelinePayload } from '../../api/timelineApi';
import { TimelineItem } from '../../types';

interface TimelineFormModalProps {
  open: boolean;
  editingItem: TimelineItem | null;
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (payload: TimelinePayload, editingId?: number) => Promise<void>;
}

export const TimelineFormModal: React.FC<TimelineFormModalProps> = ({
  open,
  editingItem,
  submitting,
  onCancel,
  onSubmit,
}) => {
  const [form] = Form.useForm<TimelinePayload>();

  useEffect(() => {
    if (!open) return;
    if (editingItem) {
      form.setFieldsValue({
        period: editingItem.Period,
        title: editingItem.Title,
        organization: editingItem.Organization,
        description: editingItem.Description ?? '',
        skills: editingItem.Skills ?? '',
        itemType: editingItem.ItemType || 'education',
        displayOrder: editingItem.DisplayOrder ?? 0,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({ itemType: 'education', displayOrder: 0 });
    }
  }, [open, editingItem, form]);

  const handleFinish = async (values: TimelinePayload) => {
    await onSubmit(values, editingItem?.Id);
  };

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={submitting}
      title={editingItem ? 'Chỉnh sửa mốc Timeline' : 'Thêm mốc Timeline mới'}
      okText={editingItem ? 'Lưu thay đổi' : 'Thêm mới'}
      cancelText="Hủy"
      width={600}
      destroyOnClose
    >
      <Form form={form} layout="vertical" onFinish={handleFinish} className="mt-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Form.Item
            name="period"
            label="Thời gian"
            rules={[{ required: true, message: 'VD: 2023 — Hiện tại' }]}
          >
            <Input placeholder="VD: 2023 — Hiện tại" />
          </Form.Item>

          <Form.Item name="itemType" label="Loại mốc">
            <Select
              options={[
                { label: 'Học tập (Education)', value: 'education' },
                { label: 'Công việc (Work)', value: 'work' },
                { label: 'Dự án (Project)', value: 'project' },
                { label: 'Thành tựu (Achievement)', value: 'achievement' },
              ]}
            />
          </Form.Item>
        </div>

        <Form.Item
          name="title"
          label="Tiêu đề / Chức danh"
          rules={[{ required: true, message: 'Vui lòng nhập tiêu đề' }]}
        >
          <Input placeholder="VD: Kỹ thuật Phần mềm (Software Engineering)" />
        </Form.Item>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Form.Item
            name="organization"
            label="Trường / Tổ chức"
            className="sm:col-span-2"
            rules={[{ required: true, message: 'Vui lòng nhập trường / tổ chức' }]}
          >
            <Input placeholder="VD: Đại học FPT (FPT University)" />
          </Form.Item>

          <Form.Item name="displayOrder" label="Thứ tự hiển thị">
            <InputNumber min={0} className="w-full" />
          </Form.Item>
        </div>

        <Form.Item
          name="skills"
          label="Kỹ năng / Công nghệ (cách nhau bởi dấu phẩy)"
        >
          <Input placeholder="React, TypeScript, Express, SQL Server" />
        </Form.Item>

        <Form.Item name="description" label="Mô tả chi tiết">
          <Input.TextArea rows={3} placeholder="Mô tả quá trình học tập hoặc dự án..." />
        </Form.Item>
      </Form>
    </Modal>
  );
};
