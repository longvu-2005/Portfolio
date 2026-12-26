import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BgColorsOutlined,
  CameraOutlined,
  CheckCircleFilled,
  CheckOutlined,
  CustomerServiceOutlined,
  DeleteOutlined,
  EditOutlined,
  ExportOutlined,
  FilePdfOutlined,
  FolderOpenOutlined,
  HistoryOutlined,
  HomeOutlined,
  KeyOutlined,
  LogoutOutlined,
  MessageOutlined,
  PlayCircleFilled,
  PlusOutlined,
  UploadOutlined,
  UserAddOutlined,
  UserOutlined,
  VideoCameraOutlined,
} from '@ant-design/icons';
import {
  Button,
  Image,
  Input,
  Popconfirm,
  Select,
  Space,
  Switch,
  Table,
  Tabs,
  Tag,
  Upload,
  message,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Link } from 'react-router-dom';
import { AdminAccount, authApi } from '../api/authApi';
import { resolveImageUrl } from '../api/axiosClient';
import { categoryApi } from '../api/categoryApi';
import { guestbookApi } from '../api/guestbookApi';
import { musicApi, MusicTrack } from '../api/musicApi';
import { projectApi } from '../api/projectApi';
import {
  CvInfo,
  settingsApi,
  ThemeMessageConfig,
  ThemeMode,
  ThemeMusicConfig,
} from '../api/settingsApi';
import { timelineApi, TimelinePayload } from '../api/timelineApi';
import {
  ChangePasswordModal,
  CreateAccountModal,
} from '../components/admin/AccountModals';
import {
  AdminFormMode,
  ProjectFormModal,
} from '../components/admin/ProjectFormModal';
import { TimelineFormModal } from '../components/admin/TimelineFormModal';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Category, GuestbookEntry, Project, TimelineItem } from '../types';

const THEME_OPTIONS: Array<{
  key: ThemeMode;
  name: string;
  desc: string;
  bgPreview: string;
  accentDot: string;
  secondaryDot: string;
}> = [
  {
    key: 'violet',
    name: 'Cosmic Violet',
    desc: 'Tím vũ trụ (#0d0924), nhấn Violet & Cyan',
    bgPreview: 'linear-gradient(135deg, #1e124d, #0a061c)',
    accentDot: '#8b5cf6',
    secondaryDot: '#22e4ff',
  },
  {
    key: 'crimson',
    name: 'Obsidian Crimson',
    desc: 'Đen ánh đỏ Ruby (#240910), nhấn Ruby & Champagne',
    bgPreview: 'linear-gradient(135deg, #240910, #0a0607)',
    accentDot: '#e11d48',
    secondaryDot: '#fde68a',
  },
  {
    key: 'emerald',
    name: 'Obsidian Emerald',
    desc: 'Đen ngọc lục bảo (#06241a), nhấn Emerald & Mint',
    bgPreview: 'linear-gradient(135deg, #06241a, #040d0a)',
    accentDot: '#10b981',
    secondaryDot: '#34d399',
  },
  {
    key: 'amber',
    name: 'Warm Obsidian',
    desc: 'Đen than ánh hổ phách (#241807), nhấn Amber & Gold',
    bgPreview: 'linear-gradient(135deg, #241807, #0c0905)',
    accentDot: '#f59e0b',
    secondaryDot: '#fde68a',
  },
  {
    key: 'ocean',
    name: 'Midnight Sapphire',
    desc: 'Xanh đêm sâu (#0a1d3a), nhấn Sapphire & Cyan',
    bgPreview: 'linear-gradient(135deg, #0a1d3a, #040a14)',
    accentDot: '#3b82f6',
    secondaryDot: '#22d3ee',
  },
  {
    key: 'newyear',
    name: 'Năm Mới (New Year)',
    desc: 'Đêm giao thừa (#070914), nhấn Vàng Champagne & Pháo hoa',
    bgPreview: 'linear-gradient(135deg, #1f1705, #070914)',
    accentDot: '#fbbf24',
    secondaryDot: '#38bdf8',
  },
  {
    key: 'tet',
    name: 'Tết Nguyên Đán (Tet)',
    desc: 'Đỏ thẫm sang trọng (#3b0a12), Lì xì, Hoa đào & Hoa mai rơi',
    bgPreview: 'linear-gradient(135deg, #3b0a12, #1a0508)',
    accentDot: '#ef4444',
    secondaryDot: '#fde047',
  },
];

export const AdminPage: React.FC = () => {
  const { user, logout } = useAuth();
  const {
    theme,
    saveGlobalTheme,
    savingTheme,
    themeMessages,
    saveThemeMessages,
    savingMessages,
    themeMusic,
    saveThemeMusic,
    refreshThemeMusic,
    savingMusic,
  } = useTheme();
  const [items, setItems] = useState<Project[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [timelineItems, setTimelineItems] = useState<TimelineItem[]>([]);
  const [guestbookEntries, setGuestbookEntries] = useState<GuestbookEntry[]>([]);
  const [musicTracks, setMusicTracks] = useState<MusicTrack[]>([]);
  const [newTrackTitle, setNewTrackTitle] = useState('');
  const [uploadingLibraryTrack, setUploadingLibraryTrack] = useState(false);
  const [cvInfo, setCvInfo] = useState<CvInfo>({ url: null, fileName: null });
  const [uploadingCv, setUploadingCv] = useState(false);
  const [uploadingMusic, setUploadingMusic] = useState(false);
  const [loading, setLoading] = useState(true);

  const [editingMessageTheme, setEditingMessageTheme] = useState<ThemeMode>(theme);
  const [draftMessages, setDraftMessages] = useState(themeMessages);
  const [draftMusic, setDraftMusic] = useState(themeMusic);

  useEffect(() => {
    setDraftMessages(themeMessages);
  }, [themeMessages]);

  useEffect(() => {
    setDraftMusic(themeMusic);
  }, [themeMusic]);

  const [activeTab, setActiveTab] = useState<string>('photo');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<AdminFormMode>('photo');
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [timelineModalOpen, setTimelineModalOpen] = useState(false);
  const [editingTimeline, setEditingTimeline] = useState<TimelineItem | null>(null);
  const [submittingTimeline, setSubmittingTimeline] = useState(false);

  const [createAccountOpen, setCreateAccountOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [
        projectList,
        categoryList,
        accountList,
        timelineList,
        guestbookList,
        cvRes,
        trackList,
      ] = await Promise.all([
        projectApi.getAll(),
        categoryApi.getAll(),
        authApi.getUsers(),
        timelineApi.getAll(),
        guestbookApi.getAllAdmin(),
        settingsApi.getCvInfo(),
        musicApi.getAll().catch(() => []),
      ]);
      setItems(projectList);
      setCategories(categoryList);
      setAccounts(accountList);
      setTimelineItems(timelineList);
      setGuestbookEntries(guestbookList);
      setCvInfo(cvRes);
      setMusicTracks(trackList);
      await refreshThemeMusic();
    } catch {
      message.error('Không thể tải dữ liệu quản trị.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Partition items cleanly across 3 tabs
  const videoItems = useMemo(
    () => items.filter((p) => p.MediaType === 'video' || p.IsShowreel),
    [items]
  );

  const projectItems = useMemo(
    () =>
      items.filter(
        (p) =>
          p.MediaType !== 'video' &&
          !p.IsShowreel &&
          (p.CategorySlug === 'du-an-code' || Boolean(p.ProjectLink))
      ),
    [items]
  );

  const photoItems = useMemo(
    () =>
      items.filter(
        (p) =>
          p.MediaType === 'image' &&
          !p.IsShowreel &&
          p.CategorySlug !== 'du-an-code' &&
          !p.ProjectLink
      ),
    [items]
  );

  const handleOpenCreate = (mode: AdminFormMode) => {
    setModalMode(mode);
    setEditingProject(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (record: Project, mode: AdminFormMode) => {
    setModalMode(mode);
    setEditingProject(record);
    setModalOpen(true);
  };

  const handleSubmitForm = async (
    formData: FormData,
    editingId?: number,
    isBulkPhoto?: boolean
  ) => {
    setSubmitting(true);
    try {
      if (isBulkPhoto) {
        const res = await projectApi.bulkCreateImages(formData);
        message.success(`Đã tải lên ${res.count} ảnh kỉ niệm thành công!`);
      } else if (editingId) {
        await projectApi.update(editingId, formData);
        message.success('Cập nhật thành công.');
      } else {
        await projectApi.create(formData);
        message.success('Thêm mới thành công.');
      }
      setModalOpen(false);
      await fetchData();
    } catch (error: unknown) {
      const errMsg =
        (error as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Thao tác thất bại.';
      message.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await projectApi.remove(id);
      message.success('Đã xóa mục.');
      await fetchData();
    } catch {
      message.error('Xóa thất bại.');
    }
  };

  const handleToggleFeatured = async (record: Project) => {
    const nextFeatured = !record.IsFeatured;
    const formData = new FormData();
    formData.append('title', record.Title);
    formData.append('categoryId', String(record.CategoryId));
    formData.append('mediaType', record.MediaType || 'image');
    formData.append('isShowreel', String(Boolean(record.IsShowreel)));
    formData.append('isFeatured', String(nextFeatured));
    if (record.EventDate) {
      formData.append('eventDate', record.EventDate.slice(0, 10));
    }
    if (record.EventYear) {
      formData.append('eventYear', String(record.EventYear));
    }
    if (record.Location) {
      formData.append('location', record.Location);
    }
    if (record.Description) {
      formData.append('description', record.Description);
    }
    try {
      await projectApi.update(record.Id, formData);
      message.success(
        nextFeatured
          ? 'Đã thêm vào list Ảnh để đời (Vòng xoay 3D).'
          : 'Đã bỏ khỏi list Ảnh để đời.'
      );
      await fetchData();
    } catch {
      message.error('Không thể cập nhật trạng thái nổi bật.');
    }
  };

  const handleSelectGlobalTheme = async (mode: ThemeMode) => {
    if (savingTheme || theme === mode) return;
    const label = THEME_OPTIONS.find((t) => t.key === mode)?.name ?? mode;
    try {
      await saveGlobalTheme(mode);
      setEditingMessageTheme(mode);
      message.success(`Đã lưu giao diện ${label} cho toàn trang.`);
    } catch {
      message.error('Không thể lưu cấu hình giao diện vào SQL Server.');
    }
  };

  const currentDraft: ThemeMessageConfig = draftMessages[editingMessageTheme];

  const handleUpdateDraftField = <K extends keyof ThemeMessageConfig>(
    field: K,
    value: ThemeMessageConfig[K]
  ) => {
    setDraftMessages((prev) => ({
      ...prev,
      [editingMessageTheme]: {
        ...prev[editingMessageTheme],
        [field]: value,
      },
    }));
  };

  const handleSaveThemeMessage = async () => {
    try {
      await saveThemeMessages(draftMessages);
      message.success('Đã lưu cấu hình lời chúc vào SQL Server.');
    } catch {
      message.error('Không thể lưu lời chúc.');
    }
  };

  const currentMusicDraft: ThemeMusicConfig = draftMusic[editingMessageTheme];

  const handleUpdateMusicField = <K extends keyof ThemeMusicConfig>(
    field: K,
    value: ThemeMusicConfig[K]
  ) => {
    setDraftMusic((prev) => ({
      ...prev,
      [editingMessageTheme]: {
        ...prev[editingMessageTheme],
        [field]: value,
      },
    }));
  };

  const handleSaveThemeMusic = async () => {
    try {
      await saveThemeMusic(draftMusic);
      message.success('Đã lưu nhạc nền cho giao diện này!');
    } catch {
      message.error('Không thể lưu nhạc nền.');
    }
  };

  const handleUploadMusicFile = async (file: File) => {
    const isLt15M = file.size / 1024 / 1024 < 15;
    if (!isLt15M) {
      message.error('File nhạc .mp3 tối đa 15MB.');
      return;
    }

    const formData = new FormData();
    formData.append('music', file);
    setUploadingMusic(true);
    try {
      const res = await settingsApi.uploadThemeMusic(formData);
      const cleanName = res.fileName.replace(/\.mp3$/i, '');
      const nextMusic = {
        ...draftMusic,
        [editingMessageTheme]: {
          enabled: true,
          url: res.url,
          title: draftMusic[editingMessageTheme].title || cleanName,
        },
      };
      setDraftMusic(nextMusic);
      await saveThemeMusic(nextMusic);
      message.success(`Đã tải lên và áp dụng bài "${res.fileName}"!`);
    } catch {
      message.error('Upload nhạc thất bại. Chỉ hỗ trợ file .mp3 tối đa 15MB.');
    } finally {
      setUploadingMusic(false);
    }
  };

  const handleClearThemeMusic = async () => {
    const nextMusic = {
      ...draftMusic,
      [editingMessageTheme]: {
        enabled: false,
        url: '',
        title: '',
      },
    };
    setDraftMusic(nextMusic);
    try {
      await saveThemeMusic(nextMusic);
      message.success('Đã xóa nhạc nền của giao diện này.');
    } catch {
      message.error('Không thể xóa nhạc nền.');
    }
  };

  const handleUploadLibraryTrack = async (file: File) => {
    const isLt15M = file.size / 1024 / 1024 < 15;
    if (!isLt15M) {
      message.error('File nhạc .mp3 tối đa 15MB.');
      return;
    }

    const formData = new FormData();
    formData.append('music', file);
    if (newTrackTitle.trim()) {
      formData.append('title', newTrackTitle.trim());
    }

    setUploadingLibraryTrack(true);
    try {
      const created = await musicApi.upload(formData);
      setMusicTracks((prev) => [created, ...prev]);
      setNewTrackTitle('');
      message.success(`Đã tải lên bài "${created.title}" vào thư viện nhạc.`);
    } catch {
      message.error('Upload nhạc thất bại. Chỉ hỗ trợ file .mp3 tối đa 15MB.');
    } finally {
      setUploadingLibraryTrack(false);
    }
  };

  const handleAssignTrackToTheme = async (
    track: MusicTrack,
    targetTheme: ThemeMode
  ) => {
    const nextMusic = {
      ...draftMusic,
      [targetTheme]: {
        enabled: true,
        url: track.fileUrl,
        title: track.title,
      },
    };
    setDraftMusic(nextMusic);
    try {
      await saveThemeMusic(nextMusic);
      const themeLabel =
        THEME_OPTIONS.find((t) => t.key === targetTheme)?.name ?? targetTheme;
      message.success(`Đã gán bài "${track.title}" cho ${themeLabel}!`);
    } catch {
      message.error('Không thể gán bài hát cho theme.');
    }
  };

  const handleDeleteLibraryTrack = async (trackId: number) => {
    try {
      await musicApi.remove(trackId);
      setMusicTracks((prev) => prev.filter((t) => t.id !== trackId));
      await refreshThemeMusic();
      message.success('Đã xóa bài hát khỏi thư viện và Storage.');
    } catch {
      message.error('Không thể xóa bài hát.');
    }
  };

  const handleUploadCv = async (file: File) => {
    const formData = new FormData();
    formData.append('cv', file);
    setUploadingCv(true);
    try {
      const res = await settingsApi.uploadCv(formData);
      setCvInfo(res);
      message.success(`Đã tải lên CV "${res.fileName}" thành công!`);
    } catch {
      message.error('Upload CV thất bại. Chỉ hỗ trợ file .pdf tối đa 10MB.');
    } finally {
      setUploadingCv(false);
    }
  };

  const handleSubmitTimeline = async (
    payload: TimelinePayload,
    editingId?: number
  ) => {
    setSubmittingTimeline(true);
    try {
      if (editingId) {
        await timelineApi.update(editingId, payload);
        message.success('Đã cập nhật mốc Timeline.');
      } else {
        await timelineApi.create(payload);
        message.success('Đã thêm mốc Timeline mới.');
      }
      setTimelineModalOpen(false);
      await fetchData();
    } catch {
      message.error('Không thể lưu mốc Timeline.');
    } finally {
      setSubmittingTimeline(false);
    }
  };

  const handleDeleteTimeline = async (id: number) => {
    try {
      await timelineApi.remove(id);
      message.success('Đã xóa mốc Timeline.');
      await fetchData();
    } catch {
      message.error('Không thể xóa mốc Timeline.');
    }
  };

  const handleToggleGuestbook = async (id: number) => {
    try {
      await guestbookApi.toggleApprove(id);
      message.success('Đã cập nhật trạng thái lưu bút.');
      await fetchData();
    } catch {
      message.error('Không thể cập nhật lưu bút.');
    }
  };

  const handleDeleteGuestbook = async (id: number) => {
    try {
      await guestbookApi.remove(id);
      message.success('Đã xóa lời nhắn.');
      await fetchData();
    } catch {
      message.error('Không thể xóa lời nhắn.');
    }
  };

  const renderActions = (record: Project, mode: AdminFormMode) => (
    <Space size="small">
      <Button
        size="small"
        icon={<EditOutlined />}
        onClick={() => handleOpenEdit(record, mode)}
      />
      <Popconfirm
        title="Xác nhận xóa?"
        description="Dữ liệu này sẽ bị xóa vĩnh viễn."
        okText="Xóa"
        cancelText="Hủy"
        okButtonProps={{ danger: true }}
        onConfirm={() => handleDelete(record.Id)}
      >
        <Button size="small" danger icon={<DeleteOutlined />} />
      </Popconfirm>
    </Space>
  );

  const photoColumns: ColumnsType<Project> = [
    {
      title: 'Ảnh',
      dataIndex: 'ImageUrl',
      key: 'ImageUrl',
      width: 90,
      render: (url: string, record) => (
        <Image
          src={resolveImageUrl(url)}
          alt={record.Title}
          width={64}
          height={48}
          className="rounded-lg border border-white/20 object-cover"
        />
      ),
    },
    {
      title: 'Tiêu đề',
      dataIndex: 'Title',
      key: 'Title',
      width: 170,
      render: (title: string) => (
        <p className="m-0 font-semibold text-[#fbfaff]">{title}</p>
      ),
    },
    {
      title: 'Địa điểm',
      dataIndex: 'Location',
      key: 'Location',
      width: 160,
      render: (loc: string | null) =>
        loc ? (
          <span className="text-xs text-[#c3bfe6]">{loc}</span>
        ) : (
          <span className="text-xs italic opacity-50">Chưa có</span>
        ),
    },
    {
      title: 'Cảm nhận',
      dataIndex: 'Description',
      key: 'Description',
      width: 220,
      render: (desc: string | null) =>
        desc?.trim() ? (
          <p className="m-0 line-clamp-2 text-xs text-[#c3bfe6]">{desc}</p>
        ) : (
          <span className="text-xs italic opacity-50">Chưa viết cảm nhận</span>
        ),
    },
    {
      title: 'Danh mục',
      dataIndex: 'CategoryName',
      key: 'CategoryName',
      width: 130,
      render: (name: string) => <Tag className="rounded-full">{name}</Tag>,
    },
    {
      title: 'Nổi bật',
      key: 'isFeatured',
      width: 115,
      render: (_, record) => (
        <button
          type="button"
          onClick={() => handleToggleFeatured(record)}
          className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-all ${
            record.IsFeatured
              ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
              : 'border-white/15 bg-white/5 text-[#c3bfe6] hover:border-white/35'
          }`}
        >
          {record.IsFeatured ? '★ Để đời' : '☆ Thường'}
        </button>
      ),
    },
    {
      title: 'Ngày đi',
      key: 'eventDate',
      width: 115,
      render: (_, record) => (
        <span className="text-xs text-[#c3bfe6]">
          {record.EventDate
            ? new Date(record.EventDate).toLocaleDateString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
              })
            : record.EventYear
              ? `Năm ${record.EventYear}`
              : '—'}
        </span>
      ),
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 120,
      render: (_, record) => renderActions(record, 'photo'),
    },
  ];

  const videoColumns: ColumnsType<Project> = [
    {
      title: 'Video',
      dataIndex: 'ImageUrl',
      key: 'ImageUrl',
      width: 90,
      render: () => (
        <div className="flex h-12 w-16 items-center justify-center rounded-lg border border-white/20 bg-black/40 text-cyan-300">
          <PlayCircleFilled className="text-xl" />
        </div>
      ),
    },
    {
      title: 'Tiêu đề thước phim',
      dataIndex: 'Title',
      key: 'Title',
      render: (title: string, record) => (
        <div>
          <div className="flex items-center gap-2">
            <p className="m-0 font-semibold text-[#fbfaff]">{title}</p>
            {record.IsShowreel && (
              <Tag className="m-0 rounded-full text-[10px]">Showreel Hero</Tag>
            )}
          </div>
          {record.Description && (
            <p className="m-0 mt-0.5 line-clamp-1 text-xs text-[#c3bfe6]">
              {record.Description}
            </p>
          )}
        </div>
      ),
    },
    {
      title: 'Ngày / Địa điểm',
      key: 'yearLocation',
      width: 170,
      render: (_, record) => (
        <div className="text-xs text-[#c3bfe6]">
          <div>
            {record.EventDate
              ? new Date(record.EventDate).toLocaleDateString('vi-VN', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                })
              : record.EventYear
                ? `Năm ${record.EventYear}`
                : '—'}
          </div>
          <div className="opacity-75">{record.Location || '—'}</div>
        </div>
      ),
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 120,
      render: (_, record) => renderActions(record, 'video'),
    },
  ];

  const projectColumns: ColumnsType<Project> = [
    {
      title: 'Ảnh bìa',
      dataIndex: 'ImageUrl',
      key: 'ImageUrl',
      width: 90,
      render: (url: string, record) => (
        <Image
          src={resolveImageUrl(url)}
          alt={record.Title}
          width={64}
          height={48}
          className="rounded-lg border border-white/20 object-cover"
        />
      ),
    },
    {
      title: 'Tên dự án',
      dataIndex: 'Title',
      key: 'Title',
      render: (title: string, record) => (
        <div>
          <p className="m-0 font-semibold text-[#fbfaff]">{title}</p>
          {record.Description && (
            <p className="m-0 mt-0.5 line-clamp-1 text-xs text-[#c3bfe6]">
              {record.Description}
            </p>
          )}
        </div>
      ),
    },
    {
      title: 'Danh mục',
      dataIndex: 'CategoryName',
      key: 'CategoryName',
      width: 140,
      render: (name: string) => <Tag className="rounded-full">{name}</Tag>,
    },
    {
      title: 'Nổi bật',
      key: 'isFeatured',
      width: 115,
      render: (_, record) => (
        <button
          type="button"
          onClick={() => handleToggleFeatured(record)}
          className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-all ${
            record.IsFeatured
              ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
              : 'border-white/15 bg-white/5 text-[#c3bfe6] hover:border-white/35'
          }`}
        >
          {record.IsFeatured ? '★ Để đời' : '☆ Thường'}
        </button>
      ),
    },
    {
      title: 'Năm',
      dataIndex: 'EventYear',
      key: 'EventYear',
      width: 90,
      render: (yr: number | null) => <span>{yr || '—'}</span>,
    },
    {
      title: 'Link dự án',
      dataIndex: 'ProjectLink',
      key: 'ProjectLink',
      width: 120,
      render: (link: string | null) =>
        link ? (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-cyan-300 hover:underline"
          >
            <span>Mở link</span>
            <ExportOutlined />
          </a>
        ) : (
          <span className="text-xs opacity-60">—</span>
        ),
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 120,
      render: (_, record) => renderActions(record, 'project'),
    },
  ];

  return (
    <div className="relative min-h-screen bg-transparent text-[#fbfaff]">
      <header className="sticky top-0 z-40 border-b border-white/15 bg-black/45 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl text-xs font-extrabold text-[#fbfaff]"
              style={{
                background:
                  'linear-gradient(135deg, var(--accent), var(--accent-2))',
              }}
            >
              LV
            </span>
            <span className="text-sm font-semibold">Admin Gallery</span>
            {user && (
              <span className="hidden text-xs text-[#c3bfe6] sm:inline">
                ({user.fullName})
              </span>
            )}
          </div>

          <Space wrap>
            <Link to="/">
              <Button icon={<HomeOutlined />}>Xem Portfolio</Button>
            </Link>
            <Button
              icon={<KeyOutlined />}
              onClick={() => setChangePasswordOpen(true)}
            >
              Đổi mật khẩu
            </Button>
            <Button icon={<LogoutOutlined />} onClick={logout}>
              Đăng xuất
            </Button>
          </Space>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {/* Global Theme Switcher (5 Themes) */}
        <section className="cosmic-glass mb-8 rounded-2xl p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="m-0 flex items-center gap-2 text-base font-bold text-[#fbfaff]">
                <BgColorsOutlined />
                <span>Giao diện trang chủ (Global Theme)</span>
              </h2>
              <p className="m-0 mt-1 text-xs text-[#c3bfe6]">
                Chọn 1 trong 5 bộ màu hiển thị cho toàn bộ trang (lưu trực tiếp vào SQL Server).
              </p>
            </div>
            {savingTheme && (
              <span className="text-xs text-cyan-300">Đang lưu cấu hình...</span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {THEME_OPTIONS.map((opt) => {
              const isSelected = theme === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  disabled={savingTheme}
                  onClick={() => handleSelectGlobalTheme(opt.key)}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                    isSelected
                      ? 'border-white/65 bg-white/10 shadow-lg'
                      : 'border-white/15 bg-black/25 hover:border-white/35'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20"
                      style={{ background: opt.bgPreview }}
                    >
                      <div className="flex gap-1">
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: opt.accentDot }}
                        />
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: opt.secondaryDot }}
                        />
                      </div>
                    </div>
                    <div className="min-w-0">
                      <p className="m-0 truncate text-sm font-bold text-[#fbfaff]">
                        {opt.name}
                      </p>
                      <p className="m-0 mt-0.5 line-clamp-1 text-xs text-[#c3bfe6]">
                        {opt.desc}
                      </p>
                    </div>
                  </div>

                  {isSelected && (
                    <CheckCircleFilled
                      className="shrink-0 text-lg"
                      style={{ color: opt.accentDot }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Custom Greeting Message Editor per Theme */}
          <div className="mt-6 border-t border-white/15 pt-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="m-0 text-sm font-bold text-[#fbfaff]">
                  Tùy chỉnh lời chúc theo từng Theme
                </h3>
                <p className="m-0 mt-0.5 text-xs text-[#c3bfe6]">
                  Chỉnh sửa tiêu đề, icon, nội dung lời chúc và chữ ký hiển thị ngoài trang chủ.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Select
                  value={editingMessageTheme}
                  onChange={(val) => setEditingMessageTheme(val)}
                  style={{ width: 210 }}
                  options={THEME_OPTIONS.map((t) => ({
                    label: t.name,
                    value: t.key,
                  }))}
                />
                <Switch
                  checked={currentDraft.enabled}
                  onChange={(checked) => handleUpdateDraftField('enabled', checked)}
                  checkedChildren="Hiện lời chúc"
                  unCheckedChildren="Đang ẩn"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-[#c3bfe6]">Tiêu đề</label>
                <Input
                  value={currentDraft.title}
                  onChange={(e) => handleUpdateDraftField('title', e.target.value)}
                  placeholder="VD: Lộc Đầu Năm Mới"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#c3bfe6]">
                  Icon trang trí
                </label>
                <Input
                  value={currentDraft.icons}
                  onChange={(e) => handleUpdateDraftField('icons', e.target.value)}
                  placeholder="VD: 🧧🌸🌼"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-[#c3bfe6]">
                  Nội dung lời chúc
                </label>
                <Input.TextArea
                  rows={2}
                  value={currentDraft.message}
                  onChange={(e) => handleUpdateDraftField('message', e.target.value)}
                  placeholder="Nhập lời chúc hiển thị..."
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#c3bfe6]">Chữ ký</label>
                <Input
                  value={currentDraft.signature}
                  onChange={(e) => handleUpdateDraftField('signature', e.target.value)}
                  placeholder="VD: — Long Vũ • FPT University —"
                />
              </div>
              <div className="flex items-end justify-end">
                <Button
                  type="primary"
                  loading={savingMessages}
                  onClick={handleSaveThemeMessage}
                >
                  Lưu lời chúc
                </Button>
              </div>
            </div>

            {/* Ambient Music Configuration per Theme */}
            <div className="mt-5 border-t border-white/10 pt-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#fbfaff]">
                  <CustomerServiceOutlined />
                  <span>Nhạc nền cho Theme đang chọn</span>
                </div>

                <Switch
                  checked={currentMusicDraft.enabled}
                  onChange={(checked) => handleUpdateMusicField('enabled', checked)}
                  checkedChildren="Bật nhạc nền"
                  unCheckedChildren="Đang tắt"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-[#c3bfe6]">
                    Dán link nhạc (.mp3 URL) hoặc tải file lên bên cạnh
                  </label>
                  <Input
                    value={currentMusicDraft.url}
                    onChange={(e) => handleUpdateMusicField('url', e.target.value)}
                    placeholder="https://.../ambient.mp3 hoặc /uploads/music/..."
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#c3bfe6]">
                    Tên bài hát / Mood
                  </label>
                  <Input
                    value={currentMusicDraft.title}
                    onChange={(e) => handleUpdateMusicField('title', e.target.value)}
                    placeholder="VD: Lo-fi Chill Night"
                  />
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <Upload
                  accept=".mp3,audio/mpeg"
                  showUploadList={false}
                  beforeUpload={(file) => {
                    handleUploadMusicFile(file);
                    return false;
                  }}
                >
                  <Button icon={<UploadOutlined />} loading={uploadingMusic}>
                    Tải file .mp3 từ máy (tối đa 15MB)
                  </Button>
                </Upload>

                <Space wrap>
                  {(currentMusicDraft.url || currentMusicDraft.enabled) && (
                    <Button
                      danger
                      icon={<DeleteOutlined />}
                      loading={savingMusic}
                      onClick={handleClearThemeMusic}
                    >
                      Xóa nhạc
                    </Button>
                  )}
                  <Button
                    type="primary"
                    icon={<CustomerServiceOutlined />}
                    loading={savingMusic}
                    onClick={handleSaveThemeMusic}
                  >
                    Lưu nhạc cho giao diện này
                  </Button>
                </Space>
              </div>
            </div>

            {/* Music Library Management Table */}
            <div className="mt-6 border-t border-white/10 pt-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="m-0 flex items-center gap-2 text-sm font-bold text-[#fbfaff]">
                    <CustomerServiceOutlined />
                    <span>Quản Lý Thư Viện Nhạc ({musicTracks.length})</span>
                  </h3>
                  <p className="m-0 mt-0.5 text-xs text-[#c3bfe6]">
                    Upload nhiều bài .mp3 lên Supabase Storage, nghe thử và chọn bài phát cho từng Theme.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    value={newTrackTitle}
                    onChange={(e) => setNewTrackTitle(e.target.value)}
                    placeholder="Tên bài hát (tuỳ chọn)"
                    style={{ width: 200 }}
                  />
                  <Upload
                    accept=".mp3,audio/mpeg"
                    showUploadList={false}
                    beforeUpload={(file) => {
                      handleUploadLibraryTrack(file);
                      return false;
                    }}
                  >
                    <Button
                      type="primary"
                      icon={<UploadOutlined />}
                      loading={uploadingLibraryTrack}
                    >
                      Tải lên bài .mp3 mới
                    </Button>
                  </Upload>
                </div>
              </div>

              <Table
                rowKey="id"
                dataSource={musicTracks}
                loading={loading}
                pagination={{ pageSize: 5, hideOnSinglePage: true }}
                scroll={{ x: 'max-content' }}
                locale={{
                  emptyText: (
                    <span className="text-xs text-[#c3bfe6]">
                      Chưa có bài nhạc nào trong thư viện.
                    </span>
                  ),
                }}
                columns={[
                  {
                    title: 'Tên bài hát',
                    dataIndex: 'title',
                    key: 'title',
                    render: (title: string, record: MusicTrack) => {
                      const assignedThemes = THEME_OPTIONS.filter(
                        (opt) =>
                          themeMusic[opt.key]?.enabled &&
                          themeMusic[opt.key]?.url === record.fileUrl
                      );
                      return (
                        <div>
                          <p className="m-0 font-semibold text-[#fbfaff]">{title}</p>
                          {assignedThemes.length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-1">
                              {assignedThemes.map((t) => (
                                <Tag
                                  key={t.key}
                                  color="purple"
                                  className="m-0 rounded-full text-[10px]"
                                >
                                  {t.key}
                                </Tag>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    },
                  },
                  {
                    title: 'Nghe thử',
                    dataIndex: 'fileUrl',
                    key: 'preview',
                    width: 240,
                    render: (url: string) => (
                      <audio
                        controls
                        preload="none"
                        src={resolveImageUrl(url)}
                        className="h-8 max-w-[220px]"
                      />
                    ),
                  },
                  {
                    title: 'Chọn phát cho theme',
                    key: 'assignTheme',
                    width: 200,
                    render: (_: unknown, record: MusicTrack) => (
                      <Select
                        placeholder="Gán cho theme..."
                        value={undefined}
                        style={{ width: 180 }}
                        onChange={(val: ThemeMode) =>
                          handleAssignTrackToTheme(record, val)
                        }
                        options={THEME_OPTIONS.map((t) => ({
                          label: t.name,
                          value: t.key,
                        }))}
                      />
                    ),
                  },
                  {
                    title: 'Thao tác',
                    key: 'actions',
                    width: 100,
                    render: (_: unknown, record: MusicTrack) => (
                      <Popconfirm
                        title="Xóa bài hát này?"
                        description="File sẽ bị xóa khỏi DB và Supabase Storage."
                        okText="Xóa"
                        cancelText="Hủy"
                        okButtonProps={{ danger: true }}
                        onConfirm={() => handleDeleteLibraryTrack(record.id)}
                      >
                        <Button size="small" danger icon={<DeleteOutlined />}>
                          Xóa
                        </Button>
                      </Popconfirm>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </section>

        {/* 3 Content Tabs + Guestbook Tab */}
        <section className="cosmic-glass rounded-2xl p-5 sm:p-6">
          <Tabs
            activeKey={activeTab}
            onChange={(key) => setActiveTab(key)}
            items={[
              {
                key: 'photo',
                label: (
                  <span className="inline-flex items-center gap-2">
                    <CameraOutlined />
                    <span>Ảnh khoảnh khắc ({photoItems.length})</span>
                  </span>
                ),
                children: (
                  <div>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <p className="m-0 text-xs text-[#c3bfe6]">
                        Hiển thị trên vòng xoay ảnh khoảnh khắc theo năm &amp; địa điểm.
                      </p>
                      <Button
                        type="primary"
                        shape="round"
                        icon={<PlusOutlined />}
                        onClick={() => handleOpenCreate('photo')}
                      >
                        Thêm ảnh mới
                      </Button>
                    </div>
                    <Table
                      rowKey="Id"
                      columns={photoColumns}
                      dataSource={photoItems}
                      loading={loading}
                      pagination={{ pageSize: 8, hideOnSinglePage: true }}
                      scroll={{ x: 'max-content' }}
                    />
                  </div>
                ),
              },
              {
                key: 'video',
                label: (
                  <span className="inline-flex items-center gap-2">
                    <VideoCameraOutlined />
                    <span>Video Showreel ({videoItems.length})</span>
                  </span>
                ),
                children: (
                  <div>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <p className="m-0 text-xs text-[#c3bfe6]">
                        Phát trên khung điện thoại 3D nằm ngang 16:9 ở đầu trang.
                      </p>
                      <Button
                        type="primary"
                        shape="round"
                        icon={<PlusOutlined />}
                        onClick={() => handleOpenCreate('video')}
                      >
                        Thêm video Showreel
                      </Button>
                    </div>
                    <Table
                      rowKey="Id"
                      columns={videoColumns}
                      dataSource={videoItems}
                      loading={loading}
                      pagination={{ pageSize: 8, hideOnSinglePage: true }}
                      scroll={{ x: 'max-content' }}
                    />
                  </div>
                ),
              },
              {
                key: 'project',
                label: (
                  <span className="inline-flex items-center gap-2">
                    <FolderOpenOutlined />
                    <span>Dự án đã làm ({projectItems.length})</span>
                  </span>
                ),
                children: (
                  <div>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <p className="m-0 text-xs text-[#c3bfe6]">
                        Hiển thị trong bảng thống kê &amp; danh sách dự án công khai.
                      </p>
                      <Button
                        type="primary"
                        shape="round"
                        icon={<PlusOutlined />}
                        onClick={() => handleOpenCreate('project')}
                      >
                        Thêm dự án mới
                      </Button>
                    </div>
                    <Table
                      rowKey="Id"
                      columns={projectColumns}
                      dataSource={projectItems}
                      loading={loading}
                      pagination={{ pageSize: 8, hideOnSinglePage: true }}
                      scroll={{ x: 'max-content' }}
                    />
                  </div>
                ),
              },
              {
                key: 'guestbook',
                label: (
                  <span className="inline-flex items-center gap-2">
                    <MessageOutlined />
                    <span>Lưu bút ({guestbookEntries.length})</span>
                  </span>
                ),
                children: (
                  <Table
                    rowKey="Id"
                    loading={loading}
                    dataSource={guestbookEntries}
                    pagination={{ pageSize: 8, hideOnSinglePage: true }}
                    scroll={{ x: 'max-content' }}
                    columns={[
                      {
                        title: 'Người gửi',
                        dataIndex: 'AuthorName',
                        key: 'AuthorName',
                        width: 160,
                        render: (name: string) => (
                          <span className="font-semibold text-[#fbfaff]">{name}</span>
                        ),
                      },
                      {
                        title: 'Lời nhắn',
                        dataIndex: 'Message',
                        key: 'Message',
                        render: (msg: string) => (
                          <p className="m-0 text-xs text-[#c3bfe6]">{msg}</p>
                        ),
                      },
                      {
                        title: 'Trạng thái',
                        dataIndex: 'IsApproved',
                        key: 'IsApproved',
                        width: 120,
                        render: (approved: boolean) => (
                          <Tag color={approved ? 'green' : 'gold'} className="rounded-full">
                            {approved ? 'Đã duyệt' : 'Chờ duyệt'}
                          </Tag>
                        ),
                      },
                      {
                        title: 'Thao tác',
                        key: 'actions',
                        width: 160,
                        render: (_, record: GuestbookEntry) => (
                          <Space size="small">
                            <Button
                              size="small"
                              icon={<CheckOutlined />}
                              onClick={() => handleToggleGuestbook(record.Id)}
                            >
                              {record.IsApproved ? 'Ẩn' : 'Duyệt'}
                            </Button>
                            <Popconfirm
                              title="Xóa lời nhắn này?"
                              okText="Xóa"
                              cancelText="Hủy"
                              okButtonProps={{ danger: true }}
                              onConfirm={() => handleDeleteGuestbook(record.Id)}
                            >
                              <Button size="small" danger icon={<DeleteOutlined />} />
                            </Popconfirm>
                          </Space>
                        ),
                      },
                    ]}
                  />
                ),
              },
            ]}
          />
        </section>

        {/* CV PDF & Career Timeline Section */}
        <section className="cosmic-glass mt-8 rounded-2xl p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
            <div>
              <h2 className="m-0 flex items-center gap-2 text-base font-bold text-[#fbfaff]">
                <FilePdfOutlined />
                <span>CV PDF &amp; Timeline nghề nghiệp</span>
              </h2>
              <p className="m-0 mt-1 text-xs text-[#c3bfe6]">
                {cvInfo.url
                  ? `CV hiện tại: ${cvInfo.fileName || 'CV.pdf'}`
                  : 'Chưa tải lên file CV PDF nào.'}
              </p>
            </div>

            <Space wrap>
              {cvInfo.url && (
                <Button
                  icon={<ExportOutlined />}
                  href={resolveImageUrl(cvInfo.url)}
                  target="_blank"
                >
                  Xem thử CV
                </Button>
              )}
              <Upload
                accept="application/pdf"
                showUploadList={false}
                beforeUpload={(file) => {
                  handleUploadCv(file);
                  return false;
                }}
              >
                <Button
                  type="primary"
                  icon={<UploadOutlined />}
                  loading={uploadingCv}
                >
                  Upload CV (.pdf)
                </Button>
              </Upload>
            </Space>
          </div>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="m-0 flex items-center gap-2 text-sm font-bold text-[#fbfaff]">
              <HistoryOutlined />
              <span>Các mốc Timeline ({timelineItems.length})</span>
            </h3>
            <Button
              type="primary"
              shape="round"
              icon={<PlusOutlined />}
              onClick={() => {
                setEditingTimeline(null);
                setTimelineModalOpen(true);
              }}
            >
              Thêm mốc Timeline
            </Button>
          </div>

          <Table
            rowKey="Id"
            loading={loading}
            dataSource={timelineItems}
            pagination={{ pageSize: 6, hideOnSinglePage: true }}
            scroll={{ x: 'max-content' }}
            columns={[
              {
                title: 'Thời gian',
                dataIndex: 'Period',
                key: 'Period',
                width: 140,
              },
              {
                title: 'Tiêu đề',
                dataIndex: 'Title',
                key: 'Title',
                render: (t: string, r: TimelineItem) => (
                  <div>
                    <p className="m-0 font-semibold text-[#fbfaff]">{t}</p>
                    <p className="m-0 text-xs text-[#c3bfe6]">{r.Organization}</p>
                  </div>
                ),
              },
              {
                title: 'Kỹ năng',
                dataIndex: 'Skills',
                key: 'Skills',
                render: (s: string | null) => (
                  <span className="text-xs text-[#c3bfe6]">{s || '—'}</span>
                ),
              },
              {
                title: 'Thao tác',
                key: 'actions',
                width: 120,
                render: (_, record: TimelineItem) => (
                  <Space size="small">
                    <Button
                      size="small"
                      icon={<EditOutlined />}
                      onClick={() => {
                        setEditingTimeline(record);
                        setTimelineModalOpen(true);
                      }}
                    />
                    <Popconfirm
                      title="Xóa mốc này?"
                      okText="Xóa"
                      cancelText="Hủy"
                      okButtonProps={{ danger: true }}
                      onConfirm={() => handleDeleteTimeline(record.Id)}
                    >
                      <Button size="small" danger icon={<DeleteOutlined />} />
                    </Popconfirm>
                  </Space>
                ),
              },
            ]}
          />
        </section>

        {/* Admin Accounts Management Section */}
        <section className="cosmic-glass mt-8 rounded-2xl p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="m-0 flex items-center gap-2 text-base font-bold text-[#fbfaff]">
                <UserOutlined />
                <span>Tài khoản quản trị ({accounts.length})</span>
              </h2>
              <p className="m-0 mt-1 text-xs text-[#c3bfe6]">
                Quản lý các tài khoản có toàn quyền truy cập trang /admin.
              </p>
            </div>

            <Space wrap>
              <Button
                icon={<KeyOutlined />}
                onClick={() => setChangePasswordOpen(true)}
              >
                Đổi mật khẩu của tôi
              </Button>
              <Button
                type="primary"
                icon={<UserAddOutlined />}
                onClick={() => setCreateAccountOpen(true)}
              >
                Tạo tài khoản mới
              </Button>
            </Space>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {accounts.map((acc) => (
              <div
                key={acc.Id}
                className="flex items-center justify-between rounded-xl border border-white/15 bg-black/25 p-3.5"
              >
                <div>
                  <p className="m-0 text-sm font-semibold text-[#fbfaff]">
                    {acc.FullName}
                  </p>
                  <p className="m-0 mt-0.5 text-xs text-[#c3bfe6]">@{acc.Username}</p>
                </div>
                <Tag className="m-0 rounded-full text-[11px]">Full Admin</Tag>
              </div>
            ))}
          </div>
        </section>
      </main>

      <ProjectFormModal
        open={modalOpen}
        mode={modalMode}
        editingProject={editingProject}
        categories={categories}
        submitting={submitting}
        onCancel={() => setModalOpen(false)}
        onSubmit={handleSubmitForm}
      />

      <CreateAccountModal
        open={createAccountOpen}
        onCancel={() => setCreateAccountOpen(false)}
        onCreated={fetchData}
      />

      <ChangePasswordModal
        open={changePasswordOpen}
        onCancel={() => setChangePasswordOpen(false)}
      />

      <TimelineFormModal
        open={timelineModalOpen}
        editingItem={editingTimeline}
        submitting={submittingTimeline}
        onCancel={() => setTimelineModalOpen(false)}
        onSubmit={handleSubmitTimeline}
      />
    </div>
  );
};
