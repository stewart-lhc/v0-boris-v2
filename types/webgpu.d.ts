// WebGPU type declarations for missing types
interface GPUDevice {}
interface GPUCanvasContext {}
interface GPUAdapter {}

// Extend Window interface for WebGPU
declare global {
  var GPU: any;
  interface Window {
    GPU?: typeof GPU;
    navigator: {
      gpu?: {
        requestAdapter(options?: any): Promise<GPUAdapter | null>;
      };
    };
  }
}

export {};