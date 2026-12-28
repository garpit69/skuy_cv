"use client";

import { useMemo } from "react";
import { CvDocument } from "@skuy-cv/templates";
import { defaultSectionOrder, defaultTheme, sampleCv } from "@skuy-cv/shared";

export function HeroPreview() {
  const sample = useMemo(() => sampleCv(), []);
  const sectionOrder = useMemo(() => defaultSectionOrder(), []);
  const theme = useMemo(
    () => defaultTheme({ templateId: "ats-klasik", color: "#05bed8", fontFamily: "serif" }),
    [],
  );

  return (
    <div className="landing-preview-stage flex justify-center overflow-hidden">
      <div className="landing-cv-scale">
        <CvDocument
          templateId="ats-klasik"
          data={sample}
          theme={theme}
          sectionOrder={sectionOrder}
          hidden={[]}
          photoUrl={null}
        />
      </div>
    </div>
  );
}
