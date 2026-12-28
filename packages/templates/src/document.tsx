import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BASE_CSS, cssVars, Photo, type TemplateProps } from "./common.js";
import { getTemplate, TEMPLATES } from "./registry.js";
import { sanitizeSectionOrder, type CvData, type CvTheme } from "@skuy-cv/shared";

export { TEMPLATES, TEMPLATE_CATEGORIES, getTemplate } from "./registry.js";
export type { TemplateDef, TemplateCategory, TemplateCategoryInfo } from "./registry.js";
export { Photo, type TemplateProps } from "./common.js";

export interface CvDocumentProps extends TemplateProps {
  templateId: string;
}

/**
 * Wrapper dokumen CV — dipakai bersama oleh pratinjau (web) dan
 * render server (PDF) sehingga hasil cetak identik dengan pratinjau.
 */
export function CvDocument(props: CvDocumentProps) {
  const tpl = getTemplate(props.templateId);
  const order = sanitizeSectionOrder(props.sectionOrder, props.data);
  const isCustomPhoto = props.theme.photoPosition === "custom";

  return (
    <div
      className={`cv t-${tpl.id}`}
      style={cssVars(props.theme)}
      data-template={tpl.id}
    >
      <style dangerouslySetInnerHTML={{ __html: `${BASE_CSS}\n${tpl.css}` }} />
      {/* Jika posisi foto kustom (bebas drag / koordinat), render langsung di kanvas dokumen */}
      {isCustomPhoto && <Photo props={props} />}
      <tpl.Component
        data={props.data}
        theme={props.theme}
        sectionOrder={order}
        hidden={props.hidden}
        photoUrl={isCustomPhoto ? null : (props.photoUrl ?? null)}
        lang={props.lang}
      />
    </div>
  );
}

/**
 * Render dokumen CV menjadi dokumen HTML lengkap untuk konversi PDF
 * melalui headless Chromium. Tanpa aset eksternal (aman untuk sandbox offline).
 */
export function renderCvHtml(
  templateId: string,
  data: CvData,
  theme: CvTheme,
  sectionOrder: string[],
  hidden: string[],
  photoUrl?: string | null,
): string {
  const markup = renderToStaticMarkup(
    <CvDocument
      templateId={templateId}
      data={data}
      theme={theme}
      sectionOrder={sectionOrder}
      hidden={hidden}
      photoUrl={photoUrl}
    />,
  );
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>CV</title>
</head>
<body style="margin:0">
${markup}
</body>
</html>`;
}
