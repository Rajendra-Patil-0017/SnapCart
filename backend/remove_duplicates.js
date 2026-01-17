const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function removeDuplicates() {
  try {
    // Get all products
    const { data: products, error: fetchError } = await supabase
      .from('products')
      .select('*')
      .order('id', { ascending: true });

    if (fetchError) throw fetchError;

    console.log(`Found ${products.length} products`);

    // Group by name and category
    const groups = {};
    products.forEach(p => {
      const key = `${p.name}-${p.category}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(p);
    });

    const duplicates = Object.values(groups).filter(g => g.length > 1);
    console.log(`Found ${duplicates.length} groups with duplicates`);

    for (const group of duplicates) {
      // Sort to prefer products with image, then by id descending
      group.sort((a, b) => {
        if (a.image && !b.image) return -1;
        if (!a.image && b.image) return 1;
        return b.id - a.id;
      });

      const toKeep = group[0];
      const toDelete = group.slice(1);

      console.log(`Keeping ${toKeep.name} (id: ${toKeep.id}, has image: ${!!toKeep.image}), deleting ${toDelete.length} duplicates`);
      const idsToDelete = toDelete.map(d => d.id);

      if (idsToDelete.length > 0) {
        const { error: deleteError } = await supabase
          .from('products')
          .delete()
          .in('id', idsToDelete);

        if (deleteError) {
          console.error(`Failed to delete products: ${deleteError.message}`);
        } else {
          console.log(`Deleted duplicate products: ${toDelete.map(d => `${d.name} id: ${d.id}`).join(', ')}`);
        }
      }
    }

    console.log('Duplicate removal completed');
  } catch (error) {
    console.error('Error:', error.message);
  }
}

removeDuplicates();
