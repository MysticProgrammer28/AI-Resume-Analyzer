import { NextRequest, NextResponse } from 'next/server';
import mammoth from 'mammoth';
import { calculateATSScore } from '@/lib/scoring';
import { analyzeResumeWithGemini } from '@/lib/gemini';

// Polyfill DOMMatrix for pdf-parse if it's missing in the environment
if (typeof global.DOMMatrix === 'undefined') {
  global.DOMMatrix = class DOMMatrix {
    constructor() {
      // Mock minimum required properties if needed, though pdf-parse often just checks for its existence
    }
  } as any;
}

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const jobRole = formData.get('jobRole') as string;
    const company = formData.get('company') as string;

    if (!file || !jobRole || !company) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let resumeText = '';

    if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
      const { PDFParse } = require('pdf-parse');
      const parser = new PDFParse({ data: buffer });
      const result = await parser.getText();
      resumeText = result.text;
    } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || file.name.endsWith('.docx')) {
      const result = await mammoth.extractRawText({ buffer });
      resumeText = result.value;
    } else {
      return NextResponse.json({ error: 'Unsupported file type. Only PDF and DOCX are supported.' }, { status: 400 });
    }

    if (!resumeText || resumeText.trim() === '') {
      return NextResponse.json({ error: 'Could not extract text from the file.' }, { status: 400 });
    }

    // 1. Calculate Score (Rule-based / TF-IDF simulated)
    const atsScore = calculateATSScore(resumeText, jobRole, company);

    // 2. Gemini Analysis
    const analysis = await analyzeResumeWithGemini(resumeText, jobRole, company);

    return NextResponse.json({
      score: atsScore,
      analysis
    });

  } catch (error: any) {
    console.error('Error analyzing resume:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
