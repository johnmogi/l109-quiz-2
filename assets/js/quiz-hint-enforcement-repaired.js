/**
 * LearnDash Quiz - Hint Enforcement (Repaired)
 * 
 * Clean implementation with working modal functionality
 * Only this file should be enqueued for hint enforcement
 */
(function($) {
    'use strict';
    
    console.log('🔧 Lilac Quiz: Hint Enforcement REPAIRED script loaded');
    
    // Configuration
    const config = {
        debug: true,
        tooltipText: 'טעית! להמשך חובה לקחת רמז!'
    };
    
    // State management
    const state = {
        hintViewed: false,
        isBlocked: false,
        currentQuestion: null
    };
    
    /**
     * Show hint modal with proper styling and functionality
     */
    function showHintModal($question) {
        console.log('💡 Opening hint modal');
        
        // Get hint content from the question
        const $hintContent = $question.find('.wpProQuiz_tipp');
        let hintText = 'רמז לא נמצא';
        
        if ($hintContent.length) {
            hintText = $hintContent.html() || $hintContent.text() || 'רמז לא נמצא';
        }
        
        // Remove existing modal
        $('#lilac-hint-modal').remove();
        
        // Create modal HTML
        const modalHTML = `
            <div id="lilac-hint-modal" class="lilac-modal">
                <div class="lilac-modal-content">
                    <span class="lilac-modal-close">&times;</span>
                    <div class="lilac-modal-body">
                        <h3 style="text-align: right; color: #333; margin-bottom: 15px;">רמז לשאלה</h3>
                        <div style="text-align: right; line-height: 1.6; color: #555;">
                            ${hintText}
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Add modal to page
        $('body').append(modalHTML);
        
        // Add modal styles if not already added
        if (!$('#lilac-modal-styles').length) {
            const modalStyles = `
                <style id="lilac-modal-styles">
                    .lilac-modal {
                        display: none;
                        position: fixed;
                        z-index: 9999;
                        left: 0;
                        top: 0;
                        width: 100%;
                        height: 100%;
                        background-color: rgba(0,0,0,0.6);
                        align-items: center;
                        justify-content: center;
                    }
                    .lilac-modal.show {
                        display: flex !important;
                    }
                    .lilac-modal-content {
                        background-color: #ffffff;
                        width: 45%;
                        max-width: 600px;
                        min-width: 400px;
                        max-height: 80vh;
                        overflow-y: auto;
                        border-radius: 10px;
                        box-shadow: 0 4px 20px rgba(0,0,0,0.3);
                        position: relative;
                        direction: rtl;
                        text-align: right;
                        font-family: Arial, sans-serif;
                    }
                    .lilac-modal-close {
                        position: absolute;
                        top: 15px;
                        right: 15px;
                        background: #dc3545;
                        color: white;
                        border: none;
                        width: 35px;
                        height: 35px;
                        cursor: pointer;
                        font-size: 20px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        border-radius: 50%;
                        transition: background-color 0.2s ease;
                        z-index: 10000;
                    }
                    .lilac-modal-close:hover {
                        background: #c82333;
                    }
                    .lilac-modal-body {
                        padding: 30px;
                        padding-top: 50px;
                    }
                </style>
            `;
            $('head').append(modalStyles);
        }
        
        // Show modal
        const $modal = $('#lilac-hint-modal');
        $modal.addClass('show');
        
        // Handle close events
        $modal.find('.lilac-modal-close').on('click', function() {
            closeHintModal();
        });
        
        $modal.on('click', function(e) {
            if (e.target === this) {
                closeHintModal();
            }
        });
        
        // Handle escape key
        $(document).on('keydown.lilac-modal', function(e) {
            if (e.keyCode === 27) { // Escape key
                closeHintModal();
            }
        });
    }
    
    /**
     * Close hint modal and enable quiz inputs
     */
    function closeHintModal() {
        console.log('🔓 Closing hint modal and enabling inputs');
        
        // Remove modal
        $('#lilac-hint-modal').removeClass('show').fadeOut(200, function() {
            $(this).remove();
        });
        
        // Remove escape key handler
        $(document).off('keydown.lilac-modal');
        
        // Mark hint as viewed
        state.hintViewed = true;
        state.isBlocked = false;
        
        // Enable all quiz inputs
        enableQuizInputs();
        
        // Update hint message to show success
        updateHintMessage();
    }
    
    /**
     * Enable all quiz inputs after hint viewing
     */
    function enableQuizInputs() {
        console.log('✅ Enabling quiz inputs');
        
        // Remove all blocking
        $('.wpProQuiz_questionListItem').each(function() {
            const $item = $(this);
            
            // Remove blocking classes and attributes
            $item.removeClass('lilac-blocked disabled');
            $item.removeAttr('data-blocked');
            
            // Reset styles
            $item.css({
                'pointer-events': 'auto',
                'cursor': 'pointer',
                'opacity': '1'
            });
            
            // Enable inputs
            $item.find('input[type="radio"], input[type="checkbox"]').each(function() {
                $(this).prop('disabled', false);
                $(this).css({
                    'pointer-events': 'auto',
                    'cursor': 'pointer',
                    'opacity': '1'
                });
            });
            
            // Remove overlays
            $item.find('.lilac-block-overlay').remove();
        });
        
        // Clear any previous selection for fresh start
        $('.wpProQuiz_questionInput').prop('checked', false);
    }
    
    /**
     * Block quiz inputs after wrong answer
     */
    function blockQuizInputs() {
        console.log('🚫 Blocking quiz inputs');
        
        state.isBlocked = true;
        
        $('.wpProQuiz_questionListItem').each(function() {
            const $item = $(this);
            
            // Add blocking class
            $item.addClass('lilac-blocked');
            $item.attr('data-blocked', 'true');
            
            // Block styles
            $item.css({
                'pointer-events': 'none',
                'cursor': 'not-allowed',
                'opacity': '0.6'
            });
            
            // Disable inputs
            $item.find('input[type="radio"], input[type="checkbox"]').each(function() {
                $(this).prop('disabled', true);
                $(this).css({
                    'pointer-events': 'none',
                    'cursor': 'not-allowed',
                    'opacity': '0.3'
                });
            });
            
            // Add visual overlay
            if (!$item.find('.lilac-block-overlay').length) {
                const overlay = $('<div class="lilac-block-overlay"></div>');
                overlay.css({
                    'position': 'absolute',
                    'top': '0',
                    'left': '0',
                    'right': '0',
                    'bottom': '0',
                    'background': 'rgba(255, 255, 255, 0.8)',
                    'z-index': '999',
                    'cursor': 'not-allowed',
                    'display': 'flex',
                    'align-items': 'center',
                    'justify-content': 'center',
                    'font-weight': 'bold',
                    'color': '#dc3545',
                    'font-size': '14px'
                });
                overlay.text('🚫 חסום - יש לצפות ברמז');
                
                $item.css('position', 'relative');
                $item.append(overlay);
            }
        });
    }
    
    /**
     * Update hint message after viewing
     */
    function updateHintMessage() {
        const $hintBox = $('.lilac-hint-box');
        if ($hintBox.length) {
            $hintBox.css({
                'background': '#d4edda',
                'border-color': '#28a745'
            });
            
            $hintBox.html(`
                <div style="display: flex; align-items: center; gap: 10px; color: #155724; font-weight: bold; font-size: 16px;">
                    <span style="color: #28a745; font-size: 18px;">✓</span>
                    <span>רמז נצפה! כעת ניתן לבחור תשובה חדשה</span>
                </div>
            `);
        }
    }
    
    /**
     * Create initial hint box for questions
     */
    function createHintBox($question) {
        // Remove existing hint box
        $question.find('.lilac-hint-box').remove();
        
        const $hintBox = $(`
            <div class="lilac-hint-box" style="
                background-color: #e3f2fd; 
                border: 2px solid #2196f3; 
                border-radius: 8px; 
                padding: 15px; 
                margin: 15px 0; 
                text-align: right; 
                direction: rtl;
            ">
                <div style="display: flex; align-items: center; gap: 10px; color: #1565c0; font-weight: bold; font-size: 16px;">
                    <span style="color: #2196f3; font-size: 18px;">💡</span>
                    <span>רוצה רמז? לחץ כאן לקבלת עזרה</span>
                    <button type="button" class="lilac-hint-button" style="
                        background: #2196f3; 
                        color: white; 
                        border: none; 
                        border-radius: 6px; 
                        padding: 8px 16px; 
                        font-size: 14px; 
                        font-weight: bold; 
                        cursor: pointer; 
                        margin-right: auto;
                    ">רמז</button>
                </div>
            </div>
        `);
        
        // Insert hint box
        const $firstBtn = $question.find('input.wpProQuiz_button').first();
        if ($firstBtn.length) {
            $hintBox.insertBefore($firstBtn);
        } else {
            $question.append($hintBox);
        }
        
        // Add click handler
        $hintBox.find('.lilac-hint-button').on('click', function(e) {
            e.preventDefault();
            showHintModal($question);
        });
        
        // Make entire box clickable
        $hintBox.on('click', function(e) {
            if (!$(e.target).hasClass('lilac-hint-button')) {
                showHintModal($question);
            }
        });
    }
    
    /**
     * Handle answer selection and check correctness
     */
    function handleAnswerSelection(event) {
        const $input = $(event.target);
        const $question = $input.closest('.wpProQuiz_listItem');
        const $hintBox = $question.find('.lilac-hint-box');
        
        console.log('🎯 Answer selected');
        
        // Wait for quiz to process the answer
        setTimeout(function() {
            // Check if answer is correct
            const $selectedItem = $input.closest('.wpProQuiz_questionListItem');
            const isCorrect = $selectedItem.hasClass('wpProQuiz_answerCorrect') || 
                            $selectedItem.hasClass('wpProQuiz_answerCorrectIncomplete');
            const isIncorrect = $selectedItem.hasClass('wpProQuiz_answerIncorrect');
            
            if (isCorrect) {
                console.log('✅ Correct answer');
                // Update hint box to success
                if ($hintBox.length) {
                    $hintBox.css({
                        'background': '#d4edda',
                        'border-color': '#28a745'
                    });
                    $hintBox.html(`
                        <div style="display: flex; align-items: center; gap: 10px; color: #155724; font-weight: bold; font-size: 16px;">
                            <span style="color: #28a745; font-size: 18px;">✅</span>
                            <span>כל הכבוד! תשובה נכונה</span>
                        </div>
                    `);
                }
            } else if (isIncorrect) {
                console.log('❌ Incorrect answer - blocking inputs');
                
                // Block inputs
                blockQuizInputs();
                
                // Update hint box to error state
                if ($hintBox.length) {
                    $hintBox.css({
                        'background': '#f8d7da',
                        'border-color': '#dc3545'
                    });
                    $hintBox.html(`
                        <div style="display: flex; align-items: center; gap: 10px; color: #721c24; font-weight: bold; font-size: 16px;">
                            <span style="color: #dc3545; font-size: 18px;">❌</span>
                            <span>תשובה שגויה! יש לצפות ברמז כדי להמשיך</span>
                            <button type="button" class="lilac-hint-button" style="
                                background: #dc3545; 
                                color: white; 
                                border: none; 
                                border-radius: 6px; 
                                padding: 8px 16px; 
                                font-size: 14px; 
                                font-weight: bold; 
                                cursor: pointer; 
                                margin-right: auto;
                            ">רמז</button>
                        </div>
                    `);
                    
                    // Add click handler for hint button
                    $hintBox.find('.lilac-hint-button').on('click', function(e) {
                        e.preventDefault();
                        showHintModal($question);
                    });
                }
            }
        }, 200);
    }
    
    /**
     * Initialize the hint enforcement system
     */
    function initHintEnforcement() {
        console.log('🚀 Initializing hint enforcement system');
        
        // Wait for DOM to be ready
        setTimeout(function() {
            const $questions = $('.wpProQuiz_listItem');
            console.log(`📋 Found ${$questions.length} questions`);
            
            if ($questions.length > 0) {
                $questions.each(function() {
                    const $question = $(this);
                    
                    // Create hint box for each question
                    createHintBox($question);
                    
                    // Add event listeners for answer selection
                    $question.find('input[type="radio"], input[type="checkbox"]').on('change', handleAnswerSelection);
                });
                
                console.log('✅ Hint enforcement initialized for all questions');
            } else {
                console.log('⚠️ No questions found, retrying...');
                setTimeout(initHintEnforcement, 1000);
            }
        }, 500);
    }
    
    // Initialize when document is ready
    $(document).ready(function() {
        console.log('📄 Document ready - starting hint enforcement');
        initHintEnforcement();
    });
    
    // Also initialize immediately in case document is already ready
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        initHintEnforcement();
    }
    
})(jQuery);
