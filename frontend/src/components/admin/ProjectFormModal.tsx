import React, { useEffect, useState } from 'react';
import { InboxOutlined } from '@ant-design/icons';
import {
  DatePicker,
  Form,
  Input,
  Modal,
  Select,
  Switch,
  Upload,
  message,
} from 'antd';
import type { UploadFile, UploadProps } from 'antd';
import dayjs, { Dayjs } from 'dayjs';
import { resolveImageUrl } from '../../api/axiosClient';
import { Category, Project } from '../../types';

export type AdminFormMode = 'photo' | 'video' | 'project';

interface ProjectFormModalProps {
  open: boolean;
  mode: AdminFormMode;
  editingProject: Project | null;
  categories: Category[];
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (
    formData: FormData,
    editingId?: number,
    isBulkPhoto?: boolean
  ) => Promise<void>;
}

interface FormValues {
  title?: string;
  description?: string;
  projectLink?: string;
  categoryId?: number;
  imageUrl?: string;
  eventDate?: Dayjs | null;
  location?: string;
  isShowreel?: boolean;
  isFeatured?: boolean;
}

const DEFAULT_PROJECT_COVER =
  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=80';

const MODAL_TITLES: Record<AdminFormMode, { create: string; edit: string }> = {
  photo: {
    create: 'Thêm ảnh khoảnh khắc',
    edit: 'Chỉnh sửa ảnh khoảnh khắc',
  },
  video: {
    create: 'Thêm video Showreel',
    edit: 'Chỉnh sửa video Showreel',
  },
  project: {
    create: 'Thêm dự án mới',
    edit: 'Chỉnh sửa dự án',
  },
};

export const ProjectFormModal: React.FC<ProjectFormModalProps> = ({
  open,
  mode,
  editingProject,
  categories,
  submitting,
  onCancel,
  onSubmit,
}) => {
  const [form] = Form.useForm<FormValues>();
  const [fileList, setFileList] = useState<UploadFile[]>([]);

  const defaultPhotoCategoryId =
    categories.find((c) => c.Slug === 'khoanh-khac' || c.Slug === 'nhiep-anh')?.Id ??
    categories[0]?.Id;
  const defaultProjectCategoryId =
    categories.find((c) => c.Slug === 'du-an-code')?.Id ?? categories[0]?.Id;

  useEffect(() => {
    if (!open) return;

    if (editingProject) {
      const initialDate = editingProject.EventDate
        ? dayjs(editingProject.EventDate)
        : editingProject.EventYear
          ? dayjs(`${editingProject.EventYear}-01-01`)
          : dayjs();

      form.setFieldsValue({
        title: editingProject.Title,
        description: editingProject.Description ?? '',
        projectLink: editingProject.ProjectLink ?? '',
        categoryId: editingProject.CategoryId,
        imageUrl: editingProject.ImageUrl,
        eventDate: initialDate,
        location: editingProject.Location ?? '',
        isShowreel: Boolean(editingProject.IsShowreel),
        isFeatured: Boolean(editingProject.IsFeatured),
      });
      setFileList([
        {
          uid: '-1',
          name: editingProject.MediaType === 'video' ? 'current-video' : 'current-image',
          status: 'done',
          url: resolveImageUrl(editingProject.ImageUrl),
        },
      ]);
    } else {
      form.resetFields();
      form.setFieldsValue({
        eventDate: dayjs(),
        isShowreel: mode === 'video',
        isFeatured: false,
        categoryId:
          mode === 'project' ? defaultProjectCategoryId : defaultPhotoCategoryId,
      });
      setFileList([]);
    }
  }, [
    open,
    mode,
    editingProject,
    form,
    defaultPhotoCategoryId,
    defaultProjectCategoryId,
  ]);

  const isVideoMode = mode === 'video';
  const isBulkPhotoCreate = mode === 'photo' && !editingProject;

  const uploadProps: UploadProps = {
    multiple: isBulkPhotoCreate,
    maxCount: isBulkPhotoCreate ? 20 : 1,
    accept: isVideoMode
      ? 'video/mp4,video/webm'
      : 'image/png,image/jpeg,image/webp,image/gif',
    listType: 'picture',
    fileList,
    beforeUpload: (file) => {
      const maxMb = isVideoMode ? 50 : 15;
      if (file.size / 1024 / 1024 >= maxMb) {
        message.error(`File "${file.name}" vượt quá ${maxMb}MB.`);
        return Upload.LIST_IGNORE;
      }
      const previewUrl = URL.createObjectURL(file);
      const nextFile: UploadFile = {
        uid: file.uid,
        name: file.name,
        status: 'done',
        url: previewUrl,
        thumbUrl: previewUrl,
        originFileObj: file,
      };
      if (isBulkPhotoCreate) {
        setFileList((prev) => [...prev, nextFile].slice(0, 20));
      } else {
        setFileList([nextFile]);
      }
      return false;
    },
    onRemove: (file) => {
      setFileList((prev) => prev.filter((item) => item.uid !== file.uid));
    },
  };

  const handleFinish = async (values: FormValues) => {
    const selectedFiles = fileList
      .map((f) => f.originFileObj)
      .filter((f): f is NonNullable<typeof f> => Boolean(f));

    const resolvedCategoryId =
      values.categoryId ??
      (mode === 'project' ? defaultProjectCategoryId : defaultPhotoCategoryId);

    if (!resolvedCategoryId) {
      message.error('Không tìm thấy danh mục hợp lệ.');
      return;
    }

    const formattedDate = values.eventDate
      ? values.eventDate.format('YYYY-MM-DD')
      : undefined;
    const derivedYear = values.eventDate ? values.eventDate.year() : undefined;

    // Multi-upload flow for Photos
    if (isBulkPhotoCreate && selectedFiles.length > 0) {
      const bulkForm = new FormData();
      if (values.title?.trim()) {
        bulkForm.append('title', values.title.trim());
      }
      bulkForm.append('categoryId', String(resolvedCategoryId));
      if (formattedDate) {
        bulkForm.append('eventDate', formattedDate);
      }
      if (derivedYear) {
        bulkForm.append('eventYear', String(derivedYear));
      }
      if (values.location?.trim()) {
        bulkForm.append('location', values.location.trim());
      }
      if (values.description?.trim()) {
        bulkForm.append('description', values.description.trim());
      }
      bulkForm.append('isFeatured', String(Boolean(values.isFeatured)));
      selectedFiles.forEach((file) => {
        bulkForm.append('images', file);
      });

      await onSubmit(bulkForm, undefined, true);
      return;
    }

    // Single-item create or edit flow
    if (mode === 'photo' && !editingProject && selectedFiles.length === 0 && !values.imageUrl?.trim()) {
      message.warning('Vui lòng chọn ít nhất 1 ảnh hoặc nhập URL ảnh.');
      return;
    }

    if (mode === 'video' && !editingProject && selectedFiles.length === 0 && !values.imageUrl?.trim()) {
      message.warning('Vui lòng tải lên video (MP4/WEBM) hoặc nhập URL video.');
      return;
    }

    const titleText = values.title?.trim() || '';
    if (!titleText) {
      message.warning('Vui lòng nhập tiêu đề.');
      return;
    }

    const formData = new FormData();
    formData.append('title', titleText);
    formData.append('categoryId', String(resolvedCategoryId));
    formData.append('mediaType', isVideoMode ? 'video' : 'image');
    formData.append(
      'isShowreel',
      String(isVideoMode ? Boolean(values.isShowreel) : false)
    );
    formData.append(
      'isFeatured',
      String(mode === 'photo' ? Boolean(values.isFeatured) : false)
    );

    if (formattedDate) {
      formData.append('eventDate', formattedDate);
    }
    if (derivedYear) {
      formData.append('eventYear', String(derivedYear));
    }
    if (values.location?.trim()) {
      formData.append('location', values.location.trim());
    }
    if (values.description?.trim()) {
      formData.append('description', values.description.trim());
    }
    if (values.projectLink?.trim()) {
      formData.append('projectLink', values.projectLink.trim());
    }

    if (selectedFiles[0]) {
      formData.append('media', selectedFiles[0]);
    } else if (values.imageUrl?.trim()) {
      formData.append('imageUrl', values.imageUrl.trim());
    } else if (mode === 'project' && !editingProject) {
      formData.append('imageUrl', DEFAULT_PROJECT_COVER);
    }

    await onSubmit(formData, editingProject?.Id, false);
  };

  const okLabel = editingProject
    ? 'Lưu thay đổi'
    : isBulkPhotoCreate && fileList.length > 0
      ? `Tải lên tất cả (${fileList.length})`
      : 'Tạo mới';

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={submitting}
      title={
        editingProject ? MODAL_TITLES[mode].edit : MODAL_TITLES[mode].create
      }
      okText={okLabel}
      cancelText="Hủy"
      width={650}
      destroyOnClose
    >
      <Form form={form} layout="vertical" onFinish={handleFinish} className="mt-4">
        <Form.Item
          name="title"
          label={
            mode === 'project'
              ? 'Tên dự án'
              : mode === 'photo'
                ? 'Tiêu đề chuyến đi / ảnh'
                : 'Tiêu đề'
          }
          rules={
            isBulkPhotoCreate
              ? []
              : [{ required: true, message: 'Vui lòng nhập tiêu đề' }]
          }
        >
          <Input
            placeholder={
              isBulkPhotoCreate
                ? 'VD: Tà Xùa (để trống sẽ tự lấy theo tên file)'
                : mode === 'project'
                  ? 'VD: Cosmic Portfolio & Gallery'
                  : mode === 'video'
                    ? 'VD: Campus Sunset Reel 2026'
                    : 'VD: Tà Xùa'
            }
          />
        </Form.Item>

        <div
          className={`grid grid-cols-1 gap-4 ${
            mode === 'video' ? 'sm:grid-cols-2' : 'sm:grid-cols-3'
          }`}
        >
          {mode !== 'video' && (
            <Form.Item
              name="categoryId"
              label="Danh mục"
              rules={[{ required: true, message: 'Vui lòng chọn danh mục' }]}
            >
              <Select
                placeholder="Chọn danh mục"
                options={categories.map((c) => ({ label: c.Name, value: c.Id }))}
              />
            </Form.Item>
          )}

          <Form.Item name="eventDate" label="Ngày đi (DD/MM/YYYY)">
            <DatePicker
              format="DD/MM/YYYY"
              placeholder="Chọn ngày"
              className="w-full"
            />
          </Form.Item>

          {mode !== 'project' && (
            <Form.Item name="location" label="Địa điểm (Location)">
              <Input placeholder="VD: Tà Xùa, Bắc Yên, Sơn La" />
            </Form.Item>
          )}
        </div>

        {mode === 'project' && (
          <Form.Item
            name="projectLink"
            label="Link dự án gốc (URL)"
            rules={[{ required: true, message: 'Vui lòng nhập link dự án gốc' }]}
          >
            <Input placeholder="https://github.com/..." />
          </Form.Item>
        )}

        {mode === 'video' && (
          <Form.Item
            name="isShowreel"
            label="Hiển thị lên Showreel đầu trang"
            valuePropName="checked"
          >
            <Switch checkedChildren="Bật" unCheckedChildren="Tắt" />
          </Form.Item>
        )}

        {mode === 'photo' && (
          <Form.Item
            name="isFeatured"
            label="Đưa vào list Ảnh để đời (Vòng xoay 3D)"
            valuePropName="checked"
          >
            <Switch checkedChildren="★ Để đời" unCheckedChildren="Thường" />
          </Form.Item>
        )}

        <Form.Item
          label={
            isBulkPhotoCreate
              ? 'Chọn hoặc kéo thả nhiều ảnh (tối đa 20 ảnh — JPG, PNG, WEBP)'
              : mode === 'video'
                ? 'Tải video lên (MP4, WEBM — tối đa 50MB)'
                : mode === 'project'
                  ? 'Ảnh bìa dự án (tuỳ chọn)'
                  : 'Tải ảnh lên (JPG, PNG, WEBP)'
          }
        >
          <Upload.Dragger {...uploadProps}>
            <p className="ant-upload-drag-icon">
              <InboxOutlined />
            </p>
            <p className="ant-upload-text text-sm">
              {isBulkPhotoCreate
                ? 'Kéo thả nhiều ảnh vào đây hoặc nhấn để chọn (có thể xóa ảnh chọn nhầm bên dưới)'
                : mode === 'video'
                  ? 'Kéo thả video MP4/WEBM vào đây hoặc nhấn để chọn'
                  : 'Kéo thả ảnh vào đây hoặc nhấn để chọn file'}
            </p>
          </Upload.Dragger>
        </Form.Item>

        {(!isBulkPhotoCreate || fileList.length === 0) && (
          <Form.Item
            name="imageUrl"
            label={
              mode === 'video'
                ? 'Hoặc nhập URL video (tuỳ chọn)'
                : 'Hoặc nhập URL ảnh (tuỳ chọn)'
            }
          >
            <Input placeholder="https://..." />
          </Form.Item>
        )}

        <Form.Item
          name="description"
          label={
            mode === 'project'
              ? 'Mô tả chi tiết'
              : mode === 'photo'
                ? 'Cảm nhận về chuyến đi / nơi này'
                : 'Mô tả ngắn'
          }
        >
          <Input.TextArea
            rows={4}
            placeholder={
              mode === 'photo'
                ? 'Săn mây sáng sớm trên đỉnh Tà Xùa, lạnh nhưng cảnh đẹp đến ngỡ ngàng...'
                : 'Ghi chú công nghệ, ý tưởng hoặc câu chuyện...'
            }
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};
