const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkMobileProducts() {
  try {
    const { data: products, error } = await supabase
      .from('products')
      .select('*')
      .eq('category', 'mobile');

    if (error) throw error;

    console.log(`Found ${products.length} mobile products:`);
    products.forEach(p => {
      console.log(`ID: ${p.id}, Name: ${p.name}, Has Image: ${!!p.image}`);
    });
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkMobileProducts();
