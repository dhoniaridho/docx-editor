import { describe, it, expect, vi, beforeEach } from 'vitest';
import JSZip from 'jszip';
import {
  unzipDocx,
  getFileList,
  getMediaMimeType,
  mediaToDataUrl,
  extractFile,
  hasFile,
  getContentSummary,
} from '../unzip';

// Mock JSZip
vi.mock('jszip', () => ({
  default: {
    loadAsync: vi.fn()
  }
}));

describe('unzip.ts coverage', () => {
  let mockZip: any;

  beforeEach(() => {
    vi.clearAllMocks();
    
    // Create a robust mock for JSZip instance
    mockZip = {
      files: {
        'word/document.xml': { dir: false, async: vi.fn().mockResolvedValue('<w:document/>') },
        'word/styles.xml': { dir: false, async: vi.fn().mockResolvedValue('<w:styles/>') },
        'word/theme/theme1.xml': { dir: false, async: vi.fn().mockResolvedValue('<w:theme/>') },
        'word/numbering.xml': { dir: false, async: vi.fn().mockResolvedValue('<w:numbering/>') },
        'word/fontTable.xml': { dir: false, async: vi.fn().mockResolvedValue('<w:fontTable/>') },
        'word/settings.xml': { dir: false, async: vi.fn().mockResolvedValue('<w:settings/>') },
        'word/webSettings.xml': { dir: false, async: vi.fn().mockResolvedValue('<w:webSettings/>') },
        'word/footnotes.xml': { dir: false, async: vi.fn().mockResolvedValue('<w:footnotes/>') },
        'word/endnotes.xml': { dir: false, async: vi.fn().mockResolvedValue('<w:endnotes/>') },
        'word/comments.xml': { dir: false, async: vi.fn().mockResolvedValue('<w:comments/>') },
        'word/commentsExtensible.xml': { dir: false, async: vi.fn().mockResolvedValue('<w:commentsExtensible/>') },
        'word/commentsExtended.xml': { dir: false, async: vi.fn().mockResolvedValue('<w:commentsExtended/>') },
        'word/_rels/document.xml.rels': { dir: false, async: vi.fn().mockResolvedValue('<w:document.xml.rels/>') },
        '_rels/.rels': { dir: false, async: vi.fn().mockResolvedValue('<w:packageRels/>') },
        '[Content_Types].xml': { dir: false, async: vi.fn().mockResolvedValue('<w:contentTypes/>') },
        'docProps/core.xml': { dir: false, async: vi.fn().mockResolvedValue('<w:coreProps/>') },
        'docProps/app.xml': { dir: false, async: vi.fn().mockResolvedValue('<w:appProps/>') },
        'docProps/custom.xml': { dir: false, async: vi.fn().mockResolvedValue('<w:customProps/>') },
        'word/header1.xml': { dir: false, async: vi.fn().mockResolvedValue('<w:header1/>') },
        'word/footer2.xml': { dir: false, async: vi.fn().mockResolvedValue('<w:footer2/>') },
        'word/media/image1.png': { dir: false, async: vi.fn().mockResolvedValue(new ArrayBuffer(10)) },
        'word/fonts/font1.ttf': { dir: false, async: vi.fn().mockResolvedValue(new ArrayBuffer(20)) },
        'some_dir/': { dir: true },
        'unknown.xml': { dir: false, async: vi.fn().mockResolvedValue('<unknown/>') },
      },
      file: vi.fn((path: string) => mockZip.files[path] || null),
    };

    (JSZip.loadAsync as any).mockResolvedValue(mockZip);
  });

  describe('unzipDocx', () => {
    it('should parse all known XML file paths and media', async () => {
      const buffer = new ArrayBuffer(0);
      const result = await unzipDocx(buffer);

      expect(result.documentXml).toBe('<w:document/>');
      expect(result.stylesXml).toBe('<w:styles/>');
      expect(result.themeXml).toBe('<w:theme/>');
      expect(result.numberingXml).toBe('<w:numbering/>');
      expect(result.fontTableXml).toBe('<w:fontTable/>');
      expect(result.settingsXml).toBe('<w:settings/>');
      expect(result.webSettingsXml).toBe('<w:webSettings/>');
      expect(result.footnotesXml).toBe('<w:footnotes/>');
      expect(result.endnotesXml).toBe('<w:endnotes/>');
      expect(result.commentsXml).toBe('<w:comments/>');
      expect(result.commentsExtensibleXml).toBe('<w:commentsExtensible/>');
      expect(result.commentsExtendedXml).toBe('<w:commentsExtended/>');
      expect(result.documentRels).toBe('<w:document.xml.rels/>');
      expect(result.packageRels).toBe('<w:packageRels/>');
      expect(result.contentTypesXml).toBe('<w:contentTypes/>');
      expect(result.corePropsXml).toBe('<w:coreProps/>');
      expect(result.appPropsXml).toBe('<w:appProps/>');
      expect(result.customPropsXml).toBe('<w:customProps/>');
      
      expect(result.headers.get('header1.xml')).toBe('<w:header1/>');
      expect(result.footers.get('footer2.xml')).toBe('<w:footer2/>');
      
      expect(result.media.has('word/media/image1.png')).toBe(true);
      expect(result.fonts.has('word/fonts/font1.ttf')).toBe(true);
      expect(result.allXml.get('unknown.xml')).toBe('<unknown/>');
    });
  });

  describe('getFileList', () => {
    it('should return a sorted list of non-directory files', async () => {
      const buffer = new ArrayBuffer(0);
      const content = await unzipDocx(buffer);
      const files = getFileList(content);
      
      expect(files).not.toContain('some_dir/');
      expect(files).toContain('word/document.xml');
      expect(files[0]).toBe('[Content_Types].xml'); // Alphabetical sort check
    });
  });

  describe('getMediaMimeType', () => {
    it('should map extensions to correct mime types', () => {
      expect(getMediaMimeType('test.png')).toBe('image/png');
      expect(getMediaMimeType('test.jpg')).toBe('image/jpeg');
      expect(getMediaMimeType('test.jpeg')).toBe('image/jpeg');
      expect(getMediaMimeType('test.gif')).toBe('image/gif');
      expect(getMediaMimeType('test.bmp')).toBe('image/bmp');
      expect(getMediaMimeType('test.tif')).toBe('image/tiff');
      expect(getMediaMimeType('test.tiff')).toBe('image/tiff');
      expect(getMediaMimeType('test.wmf')).toBe('image/x-wmf');
      expect(getMediaMimeType('test.emf')).toBe('image/x-emf');
      expect(getMediaMimeType('test.svg')).toBe('image/svg+xml');
      expect(getMediaMimeType('test.webp')).toBe('image/webp');
      expect(getMediaMimeType('test.unknown')).toBe('application/octet-stream');
    });
  });

  describe('mediaToDataUrl', () => {
    it('should correctly convert ArrayBuffer to Base64 Data URL', () => {
      const buffer = new Uint8Array([72, 101, 108, 108, 111]).buffer; // "Hello"
      const url = mediaToDataUrl(buffer, 'image/png');
      expect(url).toBe('data:image/png;base64,SGVsbG8=');
    });
  });

  describe('extractFile', () => {
    it('should return null if file does not exist', async () => {
      const content = await unzipDocx(new ArrayBuffer(0));
      const res = await extractFile(content, 'missing.xml');
      expect(res).toBeNull();
    });

    it('should return text for xml/rels files', async () => {
      const content = await unzipDocx(new ArrayBuffer(0));
      const res = await extractFile(content, 'word/document.xml');
      expect(res).toBe('<w:document/>');
    });

    it('should return arraybuffer for other files', async () => {
      const content = await unzipDocx(new ArrayBuffer(0));
      const res = await extractFile(content, 'word/media/image1.png');
      expect(res).toBeInstanceOf(ArrayBuffer);
    });
  });

  describe('hasFile', () => {
    it('should correctly identify if file exists', async () => {
      const content = await unzipDocx(new ArrayBuffer(0));
      expect(hasFile(content, 'word/document.xml')).toBe(true);
      expect(hasFile(content, 'missing.xml')).toBe(false);
    });
  });

  describe('getContentSummary', () => {
    it('should return a correct boolean/count summary', async () => {
      const content = await unzipDocx(new ArrayBuffer(0));
      const summary = getContentSummary(content);
      
      expect(summary.hasDocument).toBe(true);
      expect(summary.hasStyles).toBe(true);
      expect(summary.hasTheme).toBe(true);
      expect(summary.hasNumbering).toBe(true);
      expect(summary.hasFontTable).toBe(true);
      expect(summary.hasFootnotes).toBe(true);
      expect(summary.hasEndnotes).toBe(true);
      expect(summary.hasComments).toBe(true);
      expect(summary.headerCount).toBe(1);
      expect(summary.footerCount).toBe(1);
      expect(summary.mediaCount).toBe(1);
      expect(summary.fontCount).toBe(1);
      
      // Total files minus the directory
      expect(summary.totalFiles).toBe(Object.keys(mockZip.files).length - 1);
    });
  });
});
