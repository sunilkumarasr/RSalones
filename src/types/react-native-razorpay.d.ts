declare module 'react-native-razorpay' {
  interface Options {
    description: string;
    image?: string;
    currency: string;
    key: string;
    amount: number | string;
    name: string;
    order_id?: string;
    prefill?: {
      email?: string;
      contact?: string;
      name?: string;
    };
    theme?: {
      color?: string;
    };
  }

  const RazorpayCheckout: {
    open(options: Options): Promise<any>;
  };

  export default RazorpayCheckout;
}
