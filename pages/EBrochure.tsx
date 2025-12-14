import React, { useEffect, useRef, useState } from 'react';
import Chart from 'chart.js/auto';
import { GoogleGenAI } from "@google/genai";

// --- Helper Functions from source ---
const formatLabel = (str: string) => {
  const limit = 16;
  if (str.length <= limit) return str;
  
  const words = str.split(' ');
  const lines: string[] = [];
  let currentLine = words[0];

  for (let i = 1; i < words.length; i++) {
    if ((currentLine + " " + words[i]).length < limit) {
      currentLine += " " + words[i];
    } else {
      lines.push(currentLine);
      currentLine = words[i];
    }
  }
  lines.push(currentLine);
  return lines;
};

const processDataLabels = (labels: string[]) => {
  return labels.map(label => formatLabel(label));
};

const commonTooltipConfig = {
  callbacks: {
    title: function(tooltipItems: any) {
      const item = tooltipItems[0];
      let label = item.chart.data.labels[item.dataIndex];
      if (Array.isArray(label)) {
        return label.join(' ');
      } else {
        return label;
      }
    }
  }
};

const EBrochure: React.FC = () => {
  const serviceChartRef = useRef<HTMLCanvasElement>(null);
  const radarChartRef = useRef<HTMLCanvasElement>(null);
  const audienceChartRef = useRef<HTMLCanvasElement>(null);

  const [profession, setProfession] = useState('');
  const [deductions, setDeductions] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize Charts
  useEffect(() => {
    let serviceChart: Chart | null = null;
    let radarChart: Chart | null = null;
    let audienceChart: Chart | null = null;

    // Service Chart
    if (serviceChartRef.current) {
      const ctxService = serviceChartRef.current.getContext('2d');
      if (ctxService) {
        serviceChart = new Chart(ctxService, {
          type: 'doughnut',
          data: {
            labels: processDataLabels(["Bookkeeping (The Foundation)", "Tax Compliance (The Strategy)", "Advisory (The Future)"]) as unknown as string[],
            datasets: [{
              data: [40, 35, 25],
              backgroundColor: [
                '#4859AA', // Blue
                '#E95438', // Orange
                '#9CA3AF'  // Grey
              ],
              borderWidth: 2,
              borderColor: '#ffffff',
              hoverOffset: 4
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'bottom',
                labels: {
                  font: { family: 'Segoe UI', size: 12 }
                }
              },
              tooltip: commonTooltipConfig
            },
            layout: { padding: 20 }
          }
        });
      }
    }

    // Radar Chart
    if (radarChartRef.current) {
      const ctxRadar = radarChartRef.current.getContext('2d');
      if (ctxRadar) {
        radarChart = new Chart(ctxRadar, {
          type: 'radar',
          data: {
            labels: processDataLabels(["Data Integrity", "Tax Savings", "Strategic Insight", "Responsiveness", "Technology Usage"]) as unknown as string[],
            datasets: [
              {
                label: 'Cynergy Integrated Model',
                data: [95, 90, 95, 85, 90],
                fill: true,
                backgroundColor: 'rgba(233, 84, 56, 0.2)', // Orange tint
                borderColor: '#E95438',
                pointBackgroundColor: '#E95438',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#E95438'
              },
              {
                label: 'Traditional Firm',
                data: [60, 50, 40, 50, 40],
                fill: true,
                backgroundColor: 'rgba(156, 163, 175, 0.2)', // Grey tint
                borderColor: '#9CA3AF',
                pointBackgroundColor: '#9CA3AF',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#9CA3AF'
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            elements: {
              line: { borderWidth: 3 }
            },
            scales: {
              r: {
                angleLines: { color: 'rgba(0,0,0,0.1)' },
                grid: { color: 'rgba(0,0,0,0.1)' },
                pointLabels: {
                  font: { size: 12, family: 'Segoe UI' },
                  color: '#4B5563'
                },
                suggestedMin: 0,
                suggestedMax: 100
              }
            },
            plugins: {
              legend: { position: 'top' },
              tooltip: commonTooltipConfig
            }
          }
        });
      }
    }

    // Audience Chart
    if (audienceChartRef.current) {
      const ctxAudience = audienceChartRef.current.getContext('2d');
      if (ctxAudience) {
        audienceChart = new Chart(ctxAudience, {
          type: 'bar',
          data: {
            labels: processDataLabels(["High-Growth Startups", "Global Citizens (Expats)", "Real Estate Investors", "Professional Services"]) as unknown as string[],
            datasets: [{
              label: 'Focus Intensity',
              data: [85, 75, 80, 70], 
              backgroundColor: [
                '#4859AA', 
                '#5B6BB8', 
                '#6E7CC6', 
                '#818ED4'
              ],
              borderRadius: 6,
              borderSkipped: false
            }]
          },
          options: {
            indexAxis: 'y', 
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              x: {
                display: false,
                grid: { display: false }
              },
              y: {
                grid: { display: false },
                ticks: {
                  font: { size: 13, weight: 'bold' },
                  color: '#1F2937'
                }
              }
            },
            plugins: {
              legend: { display: false },
              tooltip: commonTooltipConfig
            }
          }
        });
      }
    }

    return () => {
      if (serviceChart) serviceChart.destroy();
      if (radarChart) radarChart.destroy();
      if (audienceChart) audienceChart.destroy();
    };
  }, []);

  const callGeminiWithRetry = async (prompt: string, retries = 3, delay = 1000): Promise<string> => {
      try {
          const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
          const response = await ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: prompt,
          });
          const text = response.text;
          if (!text) throw new Error("Empty response");
          return text;
      } catch (error) {
          if (retries === 0) throw error;
          await new Promise(resolve => setTimeout(resolve, delay));
          return callGeminiWithRetry(prompt, retries - 1, delay * 2);
      }
  };

  const generateDeductions = async () => {
    if (!profession.trim()) return;
    
    setLoading(true);
    setError(null);
    setDeductions(null);

    const prompt = `You are a senior US tax strategist at Cynergy Tax and Books. 
    Identify 5 specific, high-value tax deductions for a "${profession}" in the US.
    Format the response as a clean HTML list (<ul> with <li> tags). 
    For each item, provide a bold title and a very brief 1-sentence explanation.
    Do not include markdown backticks or introductory text. Just the HTML list.`;

    try {
        const result = await callGeminiWithRetry(prompt);
        // Process clean HTML: remove potential markdown if Gemini adds it despite instruction
        const cleanHtml = result.replace(/```html|```/g, '').trim();
        setDeductions(cleanHtml);
    } catch (err) {
        console.error("Gemini API Error:", err);
        setError("Unable to retrieve insights. Please try again.");
    } finally {
        setLoading(false);
    }
  };


  return (
    <div className="w-full bg-[#F3F4F6] text-[#1F2937] font-sans antialiased">
      <style>{`
        .chart-container {
            position: relative;
            width: 100%;
            max-width: 600px;
            margin-left: auto;
            margin-right: auto;
            height: 300px;
            max-height: 400px;
        }
        @media (min-width: 768px) {
            .chart-container {
                height: 400px;
            }
        }
        .glass-card {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border-top: 4px solid #E95438;
        }
        h1, h2, h3 {
            font-family: 'Georgia', 'Times New Roman', serif;
        }
      `}</style>

      {/* Hero Section */}
      <header className="bg-white py-16 px-4 sm:px-6 lg:px-8 text-center border-b border-gray-200">
        <h1 className="text-4xl md:text-6xl font-bold text-[#4859AA] mb-4">Precision in Numbers. <br/>Cynergy in Success.</h1>
        <p className="max-w-2xl mx-auto text-xl text-gray-500 font-light mb-8">Strategic Financial Partners for the Modern Enterprise.</p>
        <div className="flex justify-center items-center">
            {/* Main Hero Logo */}
            <div className="w-32 h-32 md:w-40 md:h-40">
                <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-lg">
                    {/* Top/Orange Shape */}
                    <circle cx="30" cy="22" r="10" fill="#E95438"/>
                    <path d="M30 35 C 30 35, 85 10, 85 50 C 85 65, 65 65, 55 60 C 70 60, 72 50, 72 45 C 72 25, 45 25, 30 35 Z" fill="#E95438"/>
                    {/* Bottom/Blue Shape (Rotated symmetry) */}
                    <circle cx="70" cy="78" r="10" fill="#4859AA"/>
                    <path d="M70 65 C 70 65, 15 90, 15 50 C 15 35, 35 35, 45 40 C 30 40, 28 50, 28 55 C 28 75, 55 75, 70 65 Z" fill="#4859AA"/>
                </svg>
            </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-24">

        {/* SECTION 1: THE PHILOSOPHY (1+1=3) */}
        <section>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                <div>
                    <h2 className="text-3xl font-bold text-[#4859AA] mb-6 border-l-4 border-[#E95438] pl-4">The Equation of Wealth</h2>
                    <p className="text-lg text-gray-700 leading-relaxed mb-6">
                        In traditional finance, the bookkeeper records history, and the tax preparer files it months later. This disconnect creates gaps where money is lost.
                    </p>
                    <p className="text-lg text-gray-700 leading-relaxed">
                        At Cynergy, we rewrite the math. By unifying your daily data with year-end strategy, we create a financial synergy that protects your assets and fuels your growth.
                    </p>
                </div>
                <div className="bg-white rounded-xl shadow-xl p-8 flex flex-col items-center justify-center text-center glass-card">
                    <div className="text-lg font-bold text-gray-400 uppercase tracking-widest mb-4">The Synergistic Effect</div>
                    <div className="flex items-center justify-center space-x-4 md:space-x-8 text-5xl md:text-7xl font-bold text-[#4859AA]">
                        <span>1</span>
                        <span className="text-[#E95438]">+</span>
                        <span>1</span>
                        <span className="text-gray-400">=</span>
                        <span className="text-[#E95438] scale-125 transform">3</span>
                    </div>
                    <p className="mt-6 text-sm text-gray-500 italic">Bookkeeping + Tax Strategy = Exponential Value</p>
                </div>
            </div>
        </section>

        {/* SECTION 2: PROCESS COMPARISON (HTML DIAGRAM) */}
        <section>
            <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-[#4859AA]">Closing the Gap</h2>
                <p className="mt-4 text-gray-600 max-w-2xl mx-auto">Visualizing the structural difference between a fractured traditional model and the unified Cynergy ecosystem.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Traditional Model */}
                <div className="bg-gray-100 rounded-lg p-6 border-2 border-dashed border-gray-300 relative opacity-75">
                    <h3 className="text-xl font-bold text-gray-500 mb-6 text-center">Traditional Fragmented Model</h3>
                    <div className="flex flex-col space-y-4">
                        <div className="bg-white p-4 rounded shadow text-center">
                            <div className="font-bold text-gray-700">Monthly Bookkeeper</div>
                            <div className="text-xs text-gray-500">Records History (Data Entry)</div>
                        </div>
                        <div className="flex justify-center text-3xl text-red-400">⬇️ ⚠️ ⬇️</div>
                        <div className="bg-red-50 p-4 rounded border border-red-200 text-center">
                            <div className="font-bold text-red-600">The "Disconnect Gap"</div>
                            <div className="text-xs text-red-500">Missed Deductions, Reactive Planning, Panic</div>
                        </div>
                        <div className="flex justify-center text-3xl text-red-400">⬇️</div>
                        <div className="bg-white p-4 rounded shadow text-center">
                            <div className="font-bold text-gray-700">Annual Tax Filer</div>
                            <div className="text-xs text-gray-500">Files History (Compliance Only)</div>
                        </div>
                    </div>
                </div>

                {/* Cynergy Model */}
                <div className="bg-white rounded-lg p-6 shadow-xl border-2 border-[#4859AA] relative">
                    <div className="absolute top-0 right-0 bg-[#E95438] text-white text-xs font-bold px-3 py-1 rounded-bl-lg">RECOMMENDED</div>
                    <h3 className="text-xl font-bold text-[#4859AA] mb-6 text-center">The Cynergy Integrated Model</h3>
                    <div className="h-full flex flex-col justify-center">
                        <div className="border-4 border-[#4859AA] rounded-xl p-6 relative">
                            {/* Connecting Line */}
                            <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
                                <div className="w-40 h-40 rounded-full border-4 border-[#E95438]"></div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 relative z-10">
                                <div className="bg-blue-50 p-4 rounded text-center">
                                    <div className="text-2xl">📊</div>
                                    <div className="font-bold text-[#4859AA] text-sm">Pristine Books</div>
                                </div>
                                <div className="bg-blue-50 p-4 rounded text-center">
                                    <div className="text-2xl">⚖️</div>
                                    <div className="font-bold text-[#4859AA] text-sm">Tax Strategy</div>
                                </div>
                            </div>
                            <div className="mt-4 bg-[#E95438] text-white p-3 rounded shadow-lg text-center relative z-20">
                                <div className="font-bold">Continuous Advisory Loop</div>
                                <div className="text-xs opacity-90">Real-time adjustments & Forecasting</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        {/* SECTION 3: SERVICE ECOSYSTEM (DOUGHNUT CHART) */}
        <section className="bg-white rounded-xl shadow-lg p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
                <div className="md:col-span-1">
                    <h2 className="text-3xl font-bold text-[#4859AA] mb-4">The Service Ecosystem</h2>
                    <p className="text-gray-600 mb-4">Our services are not isolated tasks. They are weighted pillars that support your financial structure.</p>
                    <ul className="space-y-3">
                        <li className="flex items-center"><span className="w-3 h-3 bg-[#4859AA] rounded-full mr-2"></span><span className="text-sm font-semibold">The Foundation: Bookkeeping</span></li>
                        <li className="flex items-center"><span className="w-3 h-3 bg-[#E95438] rounded-full mr-2"></span><span className="text-sm font-semibold">The Compliance: Tax Strategy</span></li>
                        <li className="flex items-center"><span className="w-3 h-3 bg-gray-400 rounded-full mr-2"></span><span className="text-sm font-semibold">The Future: Growth Advisory</span></li>
                    </ul>
                </div>
                <div className="md:col-span-2 flex justify-center">
                    <div className="chart-container">
                        <canvas ref={serviceChartRef}></canvas>
                    </div>
                </div>
            </div>
        </section>

        {/* SECTION 4: THE ADVANTAGE (RADAR CHART) */}
        <section>
            <div className="text-center mb-10">
                <h2 className="text-3xl font-bold text-[#4859AA]">The Cynergy Advantage</h2>
                <p className="text-gray-600 mt-2">Why visionaries choose us over traditional firms.</p>
            </div>
            
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                <div className="p-6 md:p-10">
                    <div className="chart-container mx-auto">
                        <canvas ref={radarChartRef}></canvas>
                    </div>
                </div>
                <div className="bg-gray-50 p-6 border-t border-gray-100">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                        <div>
                            <div className="text-[#E95438] font-bold text-xl">Audit-Proof</div>
                            <div className="text-xs text-gray-500">Data Integrity</div>
                        </div>
                        <div>
                            <div className="text-[#4859AA] font-bold text-xl">Proactive</div>
                            <div className="text-xs text-gray-500">Tax Planning</div>
                        </div>
                        <div>
                            <div className="text-gray-600 font-bold text-xl">Cloud-Native</div>
                            <div className="text-xs text-gray-500">Technology</div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        {/* SECTION 5: TARGET AUDIENCE (BAR CHART) */}
        <section>
            <h2 className="text-3xl font-bold text-[#4859AA] mb-8 border-l-4 border-[#E95438] pl-4">Curated for the Visionary</h2>
            <p className="text-gray-700 mb-8 max-w-3xl">We don't serve everyone. We specialize in complex financial lives that require architectural precision. Our expertise is distributed across four key sectors.</p>
            
            <div className="bg-white rounded-xl shadow-md p-6">
                <div className="chart-container" style={{ height: '350px' }}>
                    <canvas ref={audienceChartRef}></canvas>
                </div>
            </div>
        </section>

        {/* SECTION 6: AI TAX INSIGHT (GEMINI INTEGRATION) */}
        <section className="relative">
            <div className="absolute inset-0 bg-[#4859AA] opacity-5 rounded-3xl transform -rotate-1"></div>
            <div className="glass-card relative rounded-2xl shadow-xl p-8 md:p-12 border-t-0 border-l-4 border-[#E95438]">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    <div>
                        <div className="flex items-center space-x-3 mb-4">
                            <span className="text-2xl">✨</span>
                            <h2 className="text-3xl font-bold text-[#4859AA]">Smart Deduction Discovery</h2>
                        </div>
                        <p className="text-gray-600 mb-6">
                            Maximize your wealth architecture. Enter your profession or industry below, and our AI will identify key tax deductions you might be missing.
                        </p>
                        
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="professionInput" className="block text-sm font-semibold text-gray-700 mb-2">Your Profession / Industry</label>
                                <input 
                                  type="text" 
                                  id="professionInput" 
                                  value={profession}
                                  onChange={(e) => setProfession(e.target.value)}
                                  onKeyDown={(e) => e.key === 'Enter' && generateDeductions()}
                                  placeholder="e.g., Freelance Architect, Bakery Owner, Software Consultant" 
                                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#E95438] focus:border-transparent outline-none transition"
                                />
                            </div>
                            <button 
                              onClick={generateDeductions}
                              disabled={loading || !profession.trim()}
                              className={`w-full bg-[#4859AA] hover:bg-opacity-90 text-white font-bold py-3 px-6 rounded-lg shadow-lg transform transition hover:-translate-y-1 flex items-center justify-center space-x-2 ${loading ? 'opacity-75 cursor-not-allowed' : ''}`}
                            >
                                <span>{loading ? 'Consulting Tax Code...' : 'Reveal Opportunities'}</span>
                                {!loading && <span>✨</span>}
                            </button>
                        </div>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 min-h-[300px] flex flex-col">
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Analysis Results</h3>
                        
                        {loading && (
                          <div className="flex-1 flex flex-col items-center justify-center space-y-4">
                              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#E95438]"></div>
                              <p className="text-[#4859AA] text-sm animate-pulse">Consulting the tax code...</p>
                          </div>
                        )}

                        {!loading && !deductions && !error && (
                             <p className="text-gray-400 italic text-center mt-20">Enter your profession to see tailored tax strategies.</p>
                        )}

                        {!loading && error && (
                           <div className="text-red-500 text-sm text-center mt-4">{error}</div>
                        )}
                        
                        {!loading && deductions && (
                          <div 
                            className="prose prose-sm max-w-none text-gray-700
                              [&>ul]:space-y-3 [&>ul]:pl-0
                              [&>ul>li]:mb-3 [&>ul>li]:pl-4 [&>ul>li]:border-l-2 [&>ul>li]:border-[#E95438] [&>ul>li]:list-none
                              [&>ul>li>strong]:text-[#4859AA] [&>ul>li>strong]:block [&>ul>li>strong]:mb-1
                              [&>ul>li>b]:text-[#4859AA] [&>ul>li>b]:block [&>ul>li>b]:mb-1
                            "
                            dangerouslySetInnerHTML={{ __html: deductions }}
                          />
                        )}
                    </div>
                </div>
            </div>
        </section>

        {/* FOOTER / CTA */}
        <footer className="bg-[#4859AA] text-white rounded-t-3xl mt-12 py-16 px-8 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-[#E95438]"></div>
            <h2 className="text-3xl md:text-5xl font-serif font-bold mb-6">Turn Tax Season Into a Non-Event.</h2>
            <p className="text-blue-200 text-lg mb-10 max-w-2xl mx-auto">Join the ecosystem where numbers meet strategy.</p>
            
            {/* NEW ARCHITECTURAL CONTACT LAYOUT */}
            <div className="flex flex-col md:flex-row justify-center items-center space-y-4 md:space-y-0 text-white max-w-6xl mx-auto mb-12 text-sm md:text-base">
                
                {/* Phone */}
                <div className="flex flex-col items-center p-3">
                    <span className="text-xs font-light tracking-widest text-blue-300 uppercase mb-1">Phone Support</span>
                    <a href="tel:+16122172427" className="font-black text-lg hover:text-[#E95438] transition">+1-612-217-2427</a>
                </div>
                
                {/* Separator */}
                <div className="hidden md:block w-px h-10 bg-[#E95438]"></div>

                {/* Email */}
                <div className="flex flex-col items-center p-3">
                    <span className="text-xs font-light tracking-widest text-blue-300 uppercase mb-1">Direct Contact</span>
                    <a href="mailto:taxteam@cynergytaxandbooks.com" className="font-black text-lg hover:text-[#E95438] transition">taxteam@CynergyTaxAndBooks.com</a>
                </div>
                
                {/* Separator */}
                <div className="hidden md:block w-px h-10 bg-[#E95438]"></div>

                {/* Website */}
                <div className="flex flex-col items-center p-3">
                    <span className="text-xs font-light tracking-widest text-blue-300 uppercase mb-1">Client Portal</span>
                    <a href="https://www.cynergytaxandbooks.com" target="_blank" rel="noopener noreferrer" className="font-black text-lg hover:text-[#E95438] transition">www.CynergyTaxAndBooks.com</a>
                </div>

            </div>

            <div className="flex justify-center space-x-6 opacity-50 grayscale">
                {/* Text based trust signals */}
                <span className="border px-2 py-1 rounded text-xs font-bold">IRS e-file Provider</span>
            </div>
        </footer>

      </main>
    </div>
  );
};

export default EBrochure;