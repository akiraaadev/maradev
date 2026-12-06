import { ChangeEvent, useEffect, useState } from 'react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import {
  Check,
  ImagePlus,
  Loader2,
  LogOut,
  Plus,
  Save,
  ShieldAlert,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  googleProvider,
  removeGalleryPhoto,
  saveGalleryPhoto,
  saveSiteContent,
  seedDefaultGalleryPhotos,
} from '../firebase';
import {
  ClinicUnit,
  FIELD_LIMITS,
  GalleryPhoto,
  SiteContent,
} from '../types/clinic';
import { compressImageFileToDataUrl } from '../utils/imageCompression';
import { ClinicImage } from './ClinicImage';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  isAdmin: boolean;
  authLoading: boolean;
  siteContent: SiteContent;
  galleryPhotos: GalleryPhoto[];
  hasRemoteGallery: boolean;
}

type AdminTab = 'hero' | 'treatment' | 'assistant' | 'galleries' | 'contact';

export function AdminPanel({
  isOpen,
  onClose,
  user,
  isAdmin,
  authLoading,
  siteContent,
  galleryPhotos,
  hasRemoteGallery,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('hero');
  const [form, setForm] = useState<SiteContent>(siteContent);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Gallery new photo state
  const [newPhotoUnit, setNewPhotoUnit] = useState<ClinicUnit>('salto');
  const [newPhotoTitle, setNewPhotoTitle] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [photoBusy, setPhotoBusy] = useState(false);

  useEffect(() => {
    setForm(siteContent);
  }, [siteContent]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? `Falha ao autenticar: ${err.message}`
          : 'Não foi possível concluir o login com Google.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setStatusMsg(null);
  };

  const updateField = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleImageFileUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    onResult: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusMsg(null);
    try {
      const compressed = await compressImageFileToDataUrl(file);
      onResult(compressed);
      setStatusMsg({
        type: 'success',
        text: 'Imagem carregada e otimizada. Clique em Salvar Alterações para publicar.',
      });
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao processar imagem.',
      });
    } finally {
      e.target.value = '';
    }
  };

  const validateContent = (data: SiteContent): string | null => {
    if (data.clinicName.trim().length < FIELD_LIMITS.clinicName.min) {
      return 'O nome da clínica deve ter pelo menos 2 caracteres.';
    }
    if (data.heroTitle.trim().length < FIELD_LIMITS.heroTitle.min) {
      return 'O título principal não pode ficar vazio.';
    }
    if (data.cnpj.trim().length < FIELD_LIMITS.cnpj.min) {
      return 'Informe um CNPJ válido (mínimo 8 caracteres).';
    }
    if (
      !data.heroImageUrl.trim() ||
      !data.treatmentImageUrl.trim() ||
      !data.assistantImageUrl.trim()
    ) {
      return 'Todas as fotos principais (Clínica, Tratamento e Auxiliar) são obrigatórias.';
    }
    return null;
  };

  const handleSaveSiteContent = async () => {
    setStatusMsg(null);
    const trimmed: SiteContent = {
      ...form,
      clinicName: form.clinicName.trim(),
      clinicTagline: form.clinicTagline.trim(),
      heroTitle: form.heroTitle.trim(),
      heroSubtitle: form.heroSubtitle.trim(),
      heroHighlight1: form.heroHighlight1.trim(),
      heroHighlight2: form.heroHighlight2.trim(),
      heroHighlight3: form.heroHighlight3.trim(),
      heroImageUrl: form.heroImageUrl.trim(),
      heroCtaText: form.heroCtaText.trim(),
      treatmentSectionTitle: form.treatmentSectionTitle.trim(),
      treatmentDescription: form.treatmentDescription.trim(),
      treatmentImageUrl: form.treatmentImageUrl.trim(),
      treatmentStep1Title: form.treatmentStep1Title.trim(),
      treatmentStep1Desc: form.treatmentStep1Desc.trim(),
      treatmentStep2Title: form.treatmentStep2Title.trim(),
      treatmentStep2Desc: form.treatmentStep2Desc.trim(),
      treatmentStep3Title: form.treatmentStep3Title.trim(),
      treatmentStep3Desc: form.treatmentStep3Desc.trim(),
      assistantSectionTitle: form.assistantSectionTitle.trim(),
      assistantName: form.assistantName.trim(),
      assistantRole: form.assistantRole.trim(),
      assistantBio: form.assistantBio.trim(),
      assistantImageUrl: form.assistantImageUrl.trim(),
      gallerySectionTitle: form.gallerySectionTitle.trim(),
      gallerySectionSubtitle: form.gallerySectionSubtitle.trim(),
      saltoUnitName: form.saltoUnitName.trim(),
      saltoAddress: form.saltoAddress.trim(),
      saltoHours: form.saltoHours.trim(),
      spUnitName: form.spUnitName.trim(),
      spAddress: form.spAddress.trim(),
      spHours: form.spHours.trim(),
      phone: form.phone.trim(),
      whatsapp: form.whatsapp.trim(),
      email: form.email.trim(),
      cnpj: form.cnpj.trim(),
    };

    const validationError = validateContent(trimmed);
    if (validationError) {
      setStatusMsg({ type: 'error', text: validationError });
      return;
    }

    setSaving(true);
    try {
      await saveSiteContent(trimmed);
      setStatusMsg({ type: 'success', text: 'Alterações salvas e publicadas no site.' });
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text:
          err instanceof Error
            ? 'Erro de permissão ou validação ao salvar no banco de dados.'
            : 'Falha ao salvar alterações.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddGalleryPhoto = async () => {
    setStatusMsg(null);
    if (!newPhotoTitle.trim() || !newPhotoUrl.trim()) {
      setStatusMsg({
        type: 'error',
        text: 'Informe um título e selecione ou cole o link da foto para adicionar à galeria.',
      });
      return;
    }

    setPhotoBusy(true);
    try {
      if (!hasRemoteGallery) {
        await seedDefaultGalleryPhotos();
      }
      const nextOrder =
        galleryPhotos.filter((p) => p.unit === newPhotoUnit).length + 1;
      await saveGalleryPhoto({
        unit: newPhotoUnit,
        title: newPhotoTitle.trim(),
        caption: newPhotoCaption.trim(),
        imageUrl: newPhotoUrl.trim(),
        sortOrder: nextOrder,
      });
      setNewPhotoTitle('');
      setNewPhotoCaption('');
      setNewPhotoUrl('');
      setStatusMsg({ type: 'success', text: 'Foto adicionada à galeria com sucesso.' });
    } catch {
      setStatusMsg({ type: 'error', text: 'Não foi possível adicionar a foto.' });
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    setStatusMsg(null);
    setPhotoBusy(true);
    try {
      if (!hasRemoteGallery) {
        await seedDefaultGalleryPhotos();
      }
      await removeGalleryPhoto(photoId);
      setStatusMsg({ type: 'success', text: 'Foto removida da galeria.' });
    } catch {
      setStatusMsg({ type: 'error', text: 'Erro ao remover a foto.' });
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleSeedGalleries = async () => {
    setPhotoBusy(true);
    setStatusMsg(null);
    try {
      await seedDefaultGalleryPhotos();
      setStatusMsg({ type: 'success', text: 'Galerias padrão sincronizadas no banco de dados.' });
    } catch {
      setStatusMsg({ type: 'error', text: 'Falha ao sincronizar galerias.' });
    } finally {
      setPhotoBusy(false);
    }
  };

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'hero', label: 'Clínica e Capa' },
    { id: 'treatment', label: 'Tratamento' },
    { id: 'assistant', label: 'Auxiliar' },
    { id: 'galleries', label: 'Galerias das Unidades' },
    { id: 'contact', label: 'Endereços e CNPJ' },
  ];

  const inputCls =
    'w-full px-3.5 py-2.5 bg-white border border-[#E8DCC0] text-sm text-[#1E1914] focus:outline-none focus:border-[#9C742C] transition-colors';
  const labelCls = 'block text-xs font-medium uppercase tracking-wider text-[#5E5448] mb-1.5';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E1914]/65 backdrop-blur-sm flex items-center justify-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Painel Administrativo"
    >
      <div className="bg-white w-full h-full sm:h-auto sm:max-h-[92vh] sm:max-w-5xl border border-[#E8DCC0] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-[#FBF8F1] border-b border-[#E8DCC0] flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#9C742C]">
              Gestão de Conteúdo
            </p>
            <h2 className="font-display text-2xl font-medium text-[#1E1914]">
              Painel Administrativo
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#5E5448] hover:text-[#1E1914] border border-[#E8DCC0] bg-white transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sair</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar painel administrativo"
              className="w-10 h-10 flex items-center justify-center border border-[#E8DCC0] bg-white text-[#1E1914] hover:border-[#9C742C] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {authLoading ? (
          <div className="p-16 flex flex-col items-center justify-center gap-3 text-sm text-[#5E5448]">
            <Loader2 className="w-6 h-6 animate-spin text-[#9C742C]" />
            <span>Verificando sessão administrativa...</span>
          </div>
        ) : !user ? (
          <div className="p-8 sm:p-14 flex items-center justify-center flex-1">
            <div className="max-w-md w-full border border-[#E8DCC0] bg-[#FBF8F1] p-8 text-center space-y-5">
              <h3 className="font-display text-3xl font-medium text-[#1E1914]">
                Acesso Administrativo
              </h3>
              <p className="text-sm text-[#5E5448] leading-relaxed">
                Entre com sua conta Google autorizada para editar textos, fotos, equipe,
                galerias de Salto e São Paulo, endereços, telefone e CNPJ.
              </p>
              {authError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3">
                  {authError}
                </p>
              )}
              <button
                type="button"
                disabled={signingIn}
                onClick={handleGoogleLogin}
                className="w-full py-3 px-5 bg-[#9C742C] text-white text-sm font-medium hover:bg-[#7D5B1E] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {signingIn ? 'Conectando...' : 'Entrar com Google'}
              </button>
            </div>
          </div>
        ) : !isAdmin ? (
          <div className="p-8 sm:p-14 flex items-center justify-center flex-1">
            <div className="max-w-md w-full border border-[#E8DCC0] bg-[#FBF8F1] p-8 text-center space-y-4">
              <ShieldAlert className="w-8 h-8 text-[#9C742C] mx-auto" />
              <h3 className="font-display text-2xl font-medium text-[#1E1914]">
                Conta sem permissão de edição
              </h3>
              <p className="text-sm text-[#5E5448] leading-relaxed">
                Você entrou como <strong>{user.email}</strong>. Apenas o administrador autorizado (
                {BOOTSTRAPPED_ADMIN_EMAIL}) pode modificar o conteúdo publicado.
              </p>
              <button
                type="button"
                onClick={handleLogout}
                className="px-5 py-2.5 bg-[#9C742C] text-white text-sm font-medium hover:bg-[#7D5B1E] transition-colors cursor-pointer"
              >
                Trocar de conta
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="px-6 border-b border-[#E8DCC0] bg-white overflow-x-auto shrink-0">
              <div className="flex items-center gap-2 py-3 min-w-max">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setStatusMsg(null);
                    }}
                    className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-[#9C742C] text-white'
                        : 'bg-[#FBF8F1] text-[#5E5448] hover:text-[#1E1914] border border-[#E8DCC0]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {statusMsg && (
                <div
                  role="status"
                  className={`p-3.5 text-sm border flex items-center gap-2.5 ${
                    statusMsg.type === 'success'
                      ? 'bg-[#FBF8F1] border-[#C9A45C] text-[#1E1914]'
                      : 'bg-red-50 border-red-200 text-red-800'
                  }`}
                >
                  {statusMsg.type === 'success' && <Check className="w-4 h-4 text-[#9C742C]" />}
                  <span>{statusMsg.text}</span>
                </div>
              )}

              {activeTab === 'hero' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className={labelCls}>Nome da Clínica</label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.clinicName.max}
                      value={form.clinicName}
                      onChange={(e) => updateField('clinicName', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Subtítulo Institucional</label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.clinicTagline.max}
                      value={form.clinicTagline}
                      onChange={(e) => updateField('clinicTagline', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className={labelCls}>Título Principal (Slide 1)</label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.heroTitle.max}
                      value={form.heroTitle}
                      onChange={(e) => updateField('heroTitle', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className={labelCls}>Texto de Apresentação</label>
                    <textarea
                      rows={3}
                      maxLength={FIELD_LIMITS.heroSubtitle.max}
                      value={form.heroSubtitle}
                      onChange={(e) => updateField('heroSubtitle', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Destaque 01</label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.heroHighlight.max}
                      value={form.heroHighlight1}
                      onChange={(e) => updateField('heroHighlight1', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Destaque 02</label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.heroHighlight.max}
                      value={form.heroHighlight2}
                      onChange={(e) => updateField('heroHighlight2', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Destaque 03</label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.heroHighlight.max}
                      value={form.heroHighlight3}
                      onChange={(e) => updateField('heroHighlight3', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Texto do Botão Principal</label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.heroCtaText.max}
                      value={form.heroCtaText}
                      onChange={(e) => updateField('heroCtaText', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div className="md:col-span-2 border border-[#E8DCC0] bg-[#FBF8F1] p-4 space-y-3">
                    <label className={labelCls}>Foto da Clínica ou Proprietária (URL ou Upload)</label>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        value={form.heroImageUrl}
                        onChange={(e) => updateField('heroImageUrl', e.target.value)}
                        className={inputCls}
                        placeholder="Cole uma URL ou envie uma foto"
                      />
                      <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-[#9C742C] text-xs font-medium text-[#7D5B1E] hover:bg-[#9C742C] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Enviar Foto</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageFileUpload(e, (url) => updateField('heroImageUrl', url))
                          }
                        />
                      </label>
                    </div>
                    <div className="w-40 aspect-video border border-[#E8DCC0] overflow-hidden bg-white">
                      <ClinicImage
                        src={form.heroImageUrl}
                        alt="Prévia da capa"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'treatment' && (
                <div className="space-y-5">
                  <div>
                    <label className={labelCls}>Título da Seção de Tratamento</label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.treatmentSectionTitle.max}
                      value={form.treatmentSectionTitle}
                      onChange={(e) => updateField('treatmentSectionTitle', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Explicação de Como é Feito o Tratamento</label>
                    <textarea
                      rows={4}
                      maxLength={FIELD_LIMITS.treatmentDescription.max}
                      value={form.treatmentDescription}
                      onChange={(e) => updateField('treatmentDescription', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="border border-[#E8DCC0] p-4 space-y-3">
                      <label className={labelCls}>Etapa 1 — Título</label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.stepTitle.max}
                        value={form.treatmentStep1Title}
                        onChange={(e) => updateField('treatmentStep1Title', e.target.value)}
                        className={inputCls}
                      />
                      <label className={labelCls}>Etapa 1 — Descrição</label>
                      <textarea
                        rows={3}
                        maxLength={FIELD_LIMITS.stepDesc.max}
                        value={form.treatmentStep1Desc}
                        onChange={(e) => updateField('treatmentStep1Desc', e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div className="border border-[#E8DCC0] p-4 space-y-3">
                      <label className={labelCls}>Etapa 2 — Título</label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.stepTitle.max}
                        value={form.treatmentStep2Title}
                        onChange={(e) => updateField('treatmentStep2Title', e.target.value)}
                        className={inputCls}
                      />
                      <label className={labelCls}>Etapa 2 — Descrição</label>
                      <textarea
                        rows={3}
                        maxLength={FIELD_LIMITS.stepDesc.max}
                        value={form.treatmentStep2Desc}
                        onChange={(e) => updateField('treatmentStep2Desc', e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div className="border border-[#E8DCC0] p-4 space-y-3">
                      <label className={labelCls}>Etapa 3 — Título</label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.stepTitle.max}
                        value={form.treatmentStep3Title}
                        onChange={(e) => updateField('treatmentStep3Title', e.target.value)}
                        className={inputCls}
                      />
                      <label className={labelCls}>Etapa 3 — Descrição</label>
                      <textarea
                        rows={3}
                        maxLength={FIELD_LIMITS.stepDesc.max}
                        value={form.treatmentStep3Desc}
                        onChange={(e) => updateField('treatmentStep3Desc', e.target.value)}
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <div className="border border-[#E8DCC0] bg-[#FBF8F1] p-4 space-y-3">
                    <label className={labelCls}>Foto do Tratamento (URL ou Upload)</label>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        value={form.treatmentImageUrl}
                        onChange={(e) => updateField('treatmentImageUrl', e.target.value)}
                        className={inputCls}
                      />
                      <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-[#9C742C] text-xs font-medium text-[#7D5B1E] hover:bg-[#9C742C] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Enviar Foto</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageFileUpload(e, (url) =>
                              updateField('treatmentImageUrl', url)
                            )
                          }
                        />
                      </label>
                    </div>
                    <div className="w-40 aspect-[4/3] border border-[#E8DCC0] overflow-hidden bg-white">
                      <ClinicImage
                        src={form.treatmentImageUrl}
                        alt="Prévia do tratamento"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'assistant' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2">
                    <label className={labelCls}>Título da Seção</label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.assistantSectionTitle.max}
                      value={form.assistantSectionTitle}
                      onChange={(e) => updateField('assistantSectionTitle', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Nome da Auxiliar</label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.assistantName.max}
                      value={form.assistantName}
                      onChange={(e) => updateField('assistantName', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Cargo / Função</label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.assistantRole.max}
                      value={form.assistantRole}
                      onChange={(e) => updateField('assistantRole', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className={labelCls}>Descrição da Auxiliar</label>
                    <textarea
                      rows={4}
                      maxLength={FIELD_LIMITS.assistantBio.max}
                      value={form.assistantBio}
                      onChange={(e) => updateField('assistantBio', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div className="md:col-span-2 border border-[#E8DCC0] bg-[#FBF8F1] p-4 space-y-3">
                    <label className={labelCls}>Foto da Auxiliar (URL ou Upload)</label>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        value={form.assistantImageUrl}
                        onChange={(e) => updateField('assistantImageUrl', e.target.value)}
                        className={inputCls}
                      />
                      <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-[#9C742C] text-xs font-medium text-[#7D5B1E] hover:bg-[#9C742C] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Enviar Foto</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageFileUpload(e, (url) =>
                              updateField('assistantImageUrl', url)
                            )
                          }
                        />
                      </label>
                    </div>
                    <div className="w-28 aspect-[3/4] border border-[#E8DCC0] overflow-hidden bg-white">
                      <ClinicImage
                        src={form.assistantImageUrl}
                        alt="Prévia da auxiliar"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'galleries' && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Título da Seção de Galerias</label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.gallerySectionTitle.max}
                        value={form.gallerySectionTitle}
                        onChange={(e) => updateField('gallerySectionTitle', e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Subtítulo das Galerias</label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.gallerySectionSubtitle.max}
                        value={form.gallerySectionSubtitle}
                        onChange={(e) => updateField('gallerySectionSubtitle', e.target.value)}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="border border-[#E8DCC0] bg-[#FBF8F1] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h4 className="font-display text-xl font-medium text-[#1E1914] flex items-center gap-2">
                        <ImagePlus className="w-5 h-5 text-[#9C742C]" />
                        <span>Adicionar Foto às Galerias</span>
                      </h4>
                      {!hasRemoteGallery && (
                        <button
                          type="button"
                          disabled={photoBusy}
                          onClick={handleSeedGalleries}
                          className="px-3 py-1.5 text-xs font-medium border border-[#9C742C] text-[#7D5B1E] bg-white hover:bg-[#9C742C] hover:text-white transition-colors cursor-pointer"
                        >
                          Sincronizar Fotos Iniciais no Banco
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>Unidade</label>
                        <select
                          value={newPhotoUnit}
                          onChange={(e) => setNewPhotoUnit(e.target.value as ClinicUnit)}
                          className={inputCls}
                        >
                          <option value="salto">{form.saltoUnitName}</option>
                          <option value="saopaulo">{form.spUnitName}</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Título da Foto</label>
                        <input
                          type="text"
                          maxLength={FIELD_LIMITS.photoTitle.max}
                          value={newPhotoTitle}
                          onChange={(e) => setNewPhotoTitle(e.target.value)}
                          placeholder="Ex: Recepção da Unidade"
                          className={inputCls}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelCls}>Legenda (opcional)</label>
                        <input
                          type="text"
                          maxLength={FIELD_LIMITS.photoCaption.max}
                          value={newPhotoCaption}
                          onChange={(e) => setNewPhotoCaption(e.target.value)}
                          placeholder="Breve descrição do ambiente"
                          className={inputCls}
                        />
                      </div>
                      <div className="sm:col-span-2 flex flex-col sm:flex-row gap-3">
                        <input
                          type="text"
                          value={newPhotoUrl}
                          onChange={(e) => setNewPhotoUrl(e.target.value)}
                          placeholder="Cole o link da imagem ou envie um arquivo"
                          className={inputCls}
                        />
                        <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-[#9C742C] text-xs font-medium text-[#7D5B1E] hover:bg-[#9C742C] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Enviar Arquivo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleImageFileUpload(e, setNewPhotoUrl)}
                          />
                        </label>
                        <button
                          type="button"
                          disabled={photoBusy}
                          onClick={handleAddGalleryPhoto}
                          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#9C742C] text-white text-xs font-medium hover:bg-[#7D5B1E] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>{photoBusy ? 'Salvando...' : 'Adicionar Foto'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {(['salto', 'saopaulo'] as ClinicUnit[]).map((unitKey) => {
                      const unitPhotos = galleryPhotos.filter((p) => p.unit === unitKey);
                      return (
                        <div key={unitKey} className="space-y-3">
                          <h4 className="font-display text-xl font-medium text-[#1E1914] border-b border-[#E8DCC0] pb-2">
                            {unitKey === 'salto' ? form.saltoUnitName : form.spUnitName} (
                            {unitPhotos.length})
                          </h4>
                          {unitPhotos.map((photo) => (
                            <div
                              key={photo.id}
                              className="flex items-center gap-3 p-3 border border-[#E8DCC0] bg-white"
                            >
                              <div className="w-20 h-16 shrink-0 overflow-hidden bg-[#FBF8F1] border border-[#E8DCC0]">
                                <ClinicImage
                                  src={photo.imageUrl}
                                  alt={photo.title}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-[#1E1914] truncate">
                                  {photo.title}
                                </p>
                                <p className="text-xs text-[#5E5448] truncate">{photo.caption}</p>
                              </div>
                              <button
                                type="button"
                                disabled={photoBusy}
                                aria-label={`Remover ${photo.title}`}
                                onClick={() => handleDeletePhoto(photo.id)}
                                className="p-2 text-[#5E5448] hover:text-red-700 transition-colors shrink-0 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'contact' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="border border-[#E8DCC0] p-4 space-y-4">
                    <h4 className="font-display text-xl font-medium text-[#1E1914]">
                      Unidade Salto
                    </h4>
                    <div>
                      <label className={labelCls}>Nome da Unidade</label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.unitName.max}
                        value={form.saltoUnitName}
                        onChange={(e) => updateField('saltoUnitName', e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Endereço Completo (Salto)</label>
                      <textarea
                        rows={2}
                        maxLength={FIELD_LIMITS.address.max}
                        value={form.saltoAddress}
                        onChange={(e) => updateField('saltoAddress', e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Horário de Funcionamento (Salto)</label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.hours.max}
                        value={form.saltoHours}
                        onChange={(e) => updateField('saltoHours', e.target.value)}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="border border-[#E8DCC0] p-4 space-y-4">
                    <h4 className="font-display text-xl font-medium text-[#1E1914]">
                      Unidade São Paulo
                    </h4>
                    <div>
                      <label className={labelCls}>Nome da Unidade</label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.unitName.max}
                        value={form.spUnitName}
                        onChange={(e) => updateField('spUnitName', e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Endereço Completo (São Paulo)</label>
                      <textarea
                        rows={2}
                        maxLength={FIELD_LIMITS.address.max}
                        value={form.spAddress}
                        onChange={(e) => updateField('spAddress', e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Horário de Funcionamento (São Paulo)</label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.hours.max}
                        value={form.spHours}
                        onChange={(e) => updateField('spHours', e.target.value)}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelCls}>Telefone Principal</label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.phone.max}
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>WhatsApp (somente números com DDI)</label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.whatsapp.max}
                      value={form.whatsapp}
                      onChange={(e) => updateField('whatsapp', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>E-mail de Contato</label>
                    <input
                      type="email"
                      maxLength={FIELD_LIMITS.email.max}
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>CNPJ</label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.cnpj.max}
                      value={form.cnpj}
                      onChange={(e) => updateField('cnpj', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-[#FBF8F1] border-t border-[#E8DCC0] flex items-center justify-between gap-4 shrink-0">
              <p className="text-xs text-[#6B5F52] hidden sm:block">
                Logado como {user.email}
              </p>
              <div className="flex items-center gap-3 ml-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-xs font-medium text-[#5E5448] hover:text-[#1E1914] border border-[#E8DCC0] bg-white transition-colors cursor-pointer"
                >
                  Fechar
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveSiteContent}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-medium bg-[#9C742C] text-white hover:bg-[#7D5B1E] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Salvando...' : 'Salvar Alterações'}</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
