
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://pseflcsosgzkuxoqwlkv.supabase.co";

const supabaseKey = "sb_publishable_QfdncQFDngK27JdAmIPVRw_qG2mBKK1";

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);
