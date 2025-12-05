// Supabase Database Functions for Calculations

// Get all calculations for current user
async function getCalculations() {
  try {
    const user = await getCurrentUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabaseClient
      .from('calculations')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching calculations:', error);
    return [];
  }
}

// Save a new calculation
async function saveCalculation(month, powerConsumption, costPerKWh, result) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabaseClient
      .from('calculations')
      .insert([
        {
          user_id: user.id,
          month: month,
          power_consumption: powerConsumption,
          cost_per_kwh: costPerKWh,
          result: result,
          created_at: new Date().toISOString(),
        },
      ])
      .select();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error saving calculation:', error);
    throw error;
  }
}

// Delete a calculation
async function deleteCalculation(id) {
  try {
    const { error } = await supabaseClient
      .from('calculations')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting calculation:', error);
    throw error;
  }
}

// Get user profile
async function getUserProfile() {
  try {
    const user = await getCurrentUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabaseClient
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data || { user_id: user.id, full_name: user.user_metadata?.full_name || '', email: user.email };
  } catch (error) {
    console.error('Error fetching profile:', error);
    return null;
  }
}

// Update user profile
async function updateUserProfile(fullName, email) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabaseClient
      .from('profiles')
      .upsert([
        {
          user_id: user.id,
          full_name: fullName,
          email: email,
          updated_at: new Date().toISOString(),
        },
      ])
      .select();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error updating profile:', error);
    throw error;
  }
}
