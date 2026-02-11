#!/usr/bin/env python3
"""
UI/UX Task Evaluation Script

This script evaluates the UI/UX task by running Playwright tests
and generating a deterministic pass/fail report.

Usage:
    python evaluation.py --repo <repository_path>
"""

import subprocess
import json
import sys
import os
from pathlib import Path
from typing import Dict, List, Tuple


def run_playwright_tests(repo_path: str) -> Tuple[bool, Dict]:
    """
    Run Playwright tests and return results.
    
    Args:
        repo_path: Path to the repository to test
        
    Returns:
        Tuple of (success: bool, results: dict)
    """
    original_dir = os.getcwd()
    
    try:
        os.chdir(repo_path)
        
        # Install dependencies if needed
        if not os.path.exists('node_modules'):
            print("Installing dependencies...")
            subprocess.run(
                ['npm', 'install'],
                capture_output=True,
                text=True,
                check=True
            )
            
            # Install Playwright browsers
            subprocess.run(
                ['npx', 'playwright', 'install', 'chromium'],
                capture_output=True,
                text=True,
                check=True
            )
        
        # Run Playwright tests with JSON reporter
        print("Running Playwright tests...")
        result = subprocess.run(
            ['npx', 'playwright', 'test', '--reporter=json'],
            capture_output=True,
            text=True
        )
        
        # Parse JSON output
        try:
            # Playwright outputs JSON to stdout
            test_results = json.loads(result.stdout)
        except json.JSONDecodeError:
            # If JSON parsing fails, try to extract from output
            test_results = {
                'suites': [],
                'stats': {
                    'expected': 0,
                    'unexpected': 0,
                    'flaky': 0,
                    'skipped': 0
                }
            }
        
        return result.returncode == 0, test_results
        
    except subprocess.CalledProcessError as e:
        print(f"Error running tests: {e}")
        return False, {'error': str(e)}
    except Exception as e:
        print(f"Unexpected error: {e}")
        return False, {'error': str(e)}
    finally:
        os.chdir(original_dir)


def extract_test_results(results: Dict) -> Dict[str, bool]:
    """
    Extract individual test results from Playwright output.
    
    Args:
        results: Playwright JSON results
        
    Returns:
        Dict mapping test names to pass/fail status
    """
    test_statuses = {}
    
    def process_suite(suite: Dict, parent_title: str = ''):
        suite_title = suite.get('title', '')
        full_title = f"{parent_title}::{suite_title}" if parent_title else suite_title
        
        # Process specs (tests)
        for spec in suite.get('specs', []):
            test_title = spec.get('title', '')
            test_full_name = f"{full_title}::{test_title}"
            
            # Check if test passed
            tests = spec.get('tests', [])
            if tests:
                # Test passed if status is 'expected' or 'passed'
                status = tests[0].get('status', '')
                results_list = tests[0].get('results', [])
                
                passed = status == 'expected' or (
                    results_list and 
                    results_list[0].get('status') == 'passed'
                )
                test_statuses[test_full_name] = passed
        
        # Process nested suites
        for child_suite in suite.get('suites', []):
            process_suite(child_suite, full_title)
    
    # Process all top-level suites
    for suite in results.get('suites', []):
        process_suite(suite)
    
    return test_statuses


def generate_report(
    instance_path: str,
    repo_before_results: Dict[str, bool],
    repo_after_results: Dict[str, bool]
) -> Dict:
    """
    Generate evaluation report comparing before/after results.
    
    Args:
        instance_path: Path to instance.json
        repo_before_results: Test results for repository_before
        repo_after_results: Test results for repository_after
        
    Returns:
        Evaluation report dictionary
    """
    # Load instance configuration
    with open(instance_path, 'r') as f:
        instance = json.load(f)
    
    fail_to_pass = instance.get('FAIL_TO_PASS', [])
    pass_to_pass = instance.get('PASS_TO_PASS', [])
    
    report = {
        'instance_id': instance.get('instance_id', ''),
        'success': True,
        'fail_to_pass_validation': [],
        'pass_to_pass_validation': [],
        'summary': {
            'total_fail_to_pass': len(fail_to_pass),
            'total_pass_to_pass': len(pass_to_pass),
            'fail_to_pass_correct': 0,
            'pass_to_pass_correct': 0
        }
    }
    
    # Validate FAIL_TO_PASS tests
    for test_name in fail_to_pass:
        # Find matching test in results (fuzzy match on test name)
        before_passed = None
        after_passed = None
        
        for result_name, passed in repo_before_results.items():
            if test_name.split('::')[-1] in result_name:
                before_passed = passed
                break
        
        for result_name, passed in repo_after_results.items():
            if test_name.split('::')[-1] in result_name:
                after_passed = passed
                break
        
        # FAIL_TO_PASS: Should fail before, pass after
        correct = (before_passed == False) and (after_passed == True)
        
        if correct:
            report['summary']['fail_to_pass_correct'] += 1
        else:
            report['success'] = False
        
        report['fail_to_pass_validation'].append({
            'test': test_name,
            'before_failed': before_passed == False,
            'after_passed': after_passed == True,
            'correct': correct
        })
    
    # Validate PASS_TO_PASS tests
    for test_name in pass_to_pass:
        before_passed = None
        after_passed = None
        
        for result_name, passed in repo_before_results.items():
            if test_name.split('::')[-1] in result_name:
                before_passed = passed
                break
        
        for result_name, passed in repo_after_results.items():
            if test_name.split('::')[-1] in result_name:
                after_passed = passed
                break
        
        # PASS_TO_PASS: Should pass both before and after
        correct = (before_passed == True) and (after_passed == True)
        
        if correct:
            report['summary']['pass_to_pass_correct'] += 1
        else:
            report['success'] = False
        
        report['pass_to_pass_validation'].append({
            'test': test_name,
            'before_passed': before_passed == True,
            'after_passed': after_passed == True,
            'correct': correct
        })
    
    return report


def main():
    """Main evaluation function."""
    import argparse
    
    parser = argparse.ArgumentParser(description='UI/UX Task Evaluation')
    parser.add_argument(
        '--workspace',
        default='.',
        help='Path to workspace containing repository_before and repository_after'
    )
    args = parser.parse_args()
    
    workspace = Path(args.workspace)
    
    repo_before = workspace / 'repository_before'
    repo_after = workspace / 'repository_after'
    instance_path = workspace / 'instances' / 'instance.json'
    
    # Verify paths exist
    if not repo_before.exists():
        print(f"Error: repository_before not found at {repo_before}")
        sys.exit(1)
    
    if not repo_after.exists():
        print(f"Error: repository_after not found at {repo_after}")
        sys.exit(1)
    
    if not instance_path.exists():
        print(f"Error: instance.json not found at {instance_path}")
        sys.exit(1)
    
    print("=" * 60)
    print("UI/UX Task Evaluation")
    print("=" * 60)
    
    # Run tests on repository_before
    print("\n[1/2] Testing repository_before...")
    before_success, before_results = run_playwright_tests(str(repo_before))
    before_test_statuses = extract_test_results(before_results)
    print(f"  Repository before: {'PASSED' if before_success else 'FAILED'}")
    print(f"  Tests found: {len(before_test_statuses)}")
    
    # Run tests on repository_after
    print("\n[2/2] Testing repository_after...")
    after_success, after_results = run_playwright_tests(str(repo_after))
    after_test_statuses = extract_test_results(after_results)
    print(f"  Repository after: {'PASSED' if after_success else 'FAILED'}")
    print(f"  Tests found: {len(after_test_statuses)}")
    
    # Generate report
    print("\nGenerating evaluation report...")
    report = generate_report(
        str(instance_path),
        before_test_statuses,
        after_test_statuses
    )
    
    # Output report
    print("\n" + "=" * 60)
    print("EVALUATION REPORT")
    print("=" * 60)
    print(f"\nInstance ID: {report['instance_id']}")
    print(f"\nOverall Success: {'✓ PASS' if report['success'] else '✗ FAIL'}")
    print(f"\nFAIL_TO_PASS Tests: {report['summary']['fail_to_pass_correct']}/{report['summary']['total_fail_to_pass']}")
    print(f"PASS_TO_PASS Tests: {report['summary']['pass_to_pass_correct']}/{report['summary']['total_pass_to_pass']}")
    
    # Save report to file
    report_path = workspace / 'evaluation' / 'report.json'
    with open(report_path, 'w') as f:
        json.dump(report, f, indent=2)
    print(f"\nDetailed report saved to: {report_path}")
    
    # Exit with appropriate code
    sys.exit(0 if report['success'] else 1)


if __name__ == '__main__':
    main()
