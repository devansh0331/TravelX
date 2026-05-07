// Complete trip planning with all agents
import { scoutAgent } from './agents/scoutAgent';
import { transportAgent } from './agents/transportAgent';
import { hotelAgent } from './agents/hotelAgent';
import { budgetAgent } from './agents/budgetAgent';
import type { TripInput } from './types/trip';

const planCompleteTrip = async (input: TripInput) => {
  try {
    // Agent 1: Destination Discovery
    console.log('🌍 Agent 1: Finding perfect destinations...');
    const scoutResponse = await scoutAgent(input, (msg, progress) => {
      console.log(`  ${msg} (${progress}%)`);
    });
    
    const selectedDestination = scoutResponse.destinations[0];
    console.log(`✨ Best destination: ${selectedDestination.name}\n`);
    
    // Agent 2: Transportation Planning
    console.log('🚗 Agent 2: Planning transportation...');
    const transportResponse = await transportAgent(input, selectedDestination, (msg, progress) => {
      console.log(`  ${msg} (${progress}%)`);
    });
    
    console.log(`✨ Recommended: ${transportResponse.summary.recommendedOption}`);
    console.log(`   Duration: ${transportResponse.summary.averageDuration}`);
    console.log(`   Price: ₹${transportResponse.summary.averagePrice.toLocaleString()}\n`);
    
    // Agent 3: Hotel Booking
    console.log('🏨 Agent 3: Finding best accommodations...');
    const hotelResponse = await hotelAgent(input, selectedDestination, (msg, progress) => {
      console.log(`  ${msg} (${progress}%)`);
    });
    
    console.log(`✨ Top pick: ${hotelResponse.accommodations[0].name}`);
    console.log(`   Rating: ${hotelResponse.accommodations[0].guestRating}/10`);
    console.log(`   Price: ₹${hotelResponse.accommodations[0].priceBreakdown.totalPrice.toLocaleString()}\n`);
    
    // Agent 4: Budget Calculation
    console.log('💰 Agent 4: Calculating complete budget...');
    const budgetResponse = await budgetAgent(
      input, 
      selectedDestination, 
      hotelResponse, 
      transportResponse,
      (msg, progress) => {
        console.log(`  ${msg} (${progress}%)`);
      }
    );
    
    // Final Summary
    console.log('\n🎉 TRIP PLANNING COMPLETE! 🎉\n');
    console.log('=' .repeat(50));
    console.log(`📍 Destination: ${selectedDestination.name}`);
    console.log(`📅 Duration: ${budgetResponse.searchContext.duration} days`);
    console.log(`👥 Travelers: ${input.travelers}`);
    console.log('\n💰 BUDGET SUMMARY:');
    console.log(`   Total Estimated: ₹${budgetResponse.totalBudget.totalEstimated.toLocaleString()}`);
    console.log(`   Optimized Cost: ₹${budgetResponse.totalBudget.totalOptimized.toLocaleString()}`);
    console.log(`   Potential Savings: ₹${budgetResponse.totalBudget.potentialSavings.toLocaleString()}`);
    console.log(`   Recommended Budget: ₹${budgetResponse.totalBudget.finalRecommended.toLocaleString()}`);
    console.log(`   Daily Budget: ₹${budgetResponse.dailyBudget.averagePerDay.toLocaleString()}/day`);
    
    console.log('\n💡 TOP SAVINGS TIPS:');
    budgetResponse.savingOpportunities.slice(0, 3).forEach(tip => {
      console.log(`   • ${tip.title}: Save ₹${tip.potentialSavings.toLocaleString()}`);
    });
    
    return {
      destination: selectedDestination,
      transport: transportResponse,
      accommodation: hotelResponse,
      budget: budgetResponse
    };
    
  } catch (error) {
    console.error('❌ Trip planning failed:', error);
    throw error;
  }
};